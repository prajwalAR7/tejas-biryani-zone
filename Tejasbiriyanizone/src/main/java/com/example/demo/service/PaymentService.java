package com.example.demo.service;

import com.example.demo.dto.PaymentDtos;
import com.example.demo.entity.CustomerOrder;
import com.example.demo.entity.MonthlyLedgerEntry;
import com.example.demo.exception.BadRequestException;
import com.example.demo.repository.CustomerOrderRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PaymentService {

    private static final DateTimeFormatter MONTH_KEY_FMT = DateTimeFormatter.ofPattern("MMM-yyyy", Locale.ENGLISH);

    private final CustomerOrderRepository orderRepository;
    private final OrderService orderService;
    private final LedgerService ledgerService;

    public PaymentService(CustomerOrderRepository orderRepository, OrderService orderService, LedgerService ledgerService) {
        this.orderRepository = orderRepository;
        this.orderService = orderService;
        this.ledgerService = ledgerService;
    }

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Value("${razorpay.webhook.secret:tbz_webhook_secret_dev}")
    private String webhookSecret;

    @Transactional
    public Map<String, Object> createRazorpayOrder(Long orderId) {
        CustomerOrder order = orderService.getOrderById(orderId);
        if ("PAID".equalsIgnoreCase(order.getStatus())) {
            throw new BadRequestException("Order is already paid: " + order.getOrderCode());
        }

        long amountInPaise = order.getGrandTotal().multiply(new BigDecimal("100")).longValue();
        String rzpOrderId;
        boolean simulated = false;

        if (isPlaceholderKey()) {
            rzpOrderId = "order_tbz_sim_" + order.getId() + "_" + System.currentTimeMillis();
            simulated = true;
        } else {
            try {
                RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
                JSONObject options = new JSONObject();
                options.put("amount", amountInPaise);
                options.put("currency", "INR");
                options.put("receipt", order.getOrderCode());
                Order rzpOrder = client.orders.create(options);
                rzpOrderId = rzpOrder.get("id");
            } catch (Exception e) {
                throw new BadRequestException("Razorpay order creation failed: " + e.getMessage());
            }
        }

        order.setRazorpayOrderId(rzpOrderId);
        orderRepository.save(order);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("orderId", order.getId());
        resp.put("orderCode", order.getOrderCode());
        resp.put("razorpayOrderId", rzpOrderId);
        resp.put("razorpayKeyId", razorpayKeyId);
        resp.put("amountInPaise", amountInPaise);
        resp.put("amountInRupees", order.getGrandTotal());
        resp.put("currency", "INR");
        resp.put("simulated", simulated);
        return resp;
    }

    @Transactional
    public Map<String, Object> verifyRazorpayPayment(PaymentDtos.RazorpayVerifyRequest req) {
        CustomerOrder order = orderService.getOrderById(req.getOrderId());

        boolean isSimulatedOrder = req.getRazorpayOrderId().startsWith("order_tbz_sim_");
        if (isPlaceholderKey() || isSimulatedOrder) {
            // Do NOT auto-mark PAID without genuine Razorpay keys; require Admin/Owner verification
            order.setPaymentStatus("PENDING_VERIFICATION");
            order.setPaymentVerified(false);
            order.setPaymentMode(req.getPaymentMode() != null ? req.getPaymentMode() : "DIRECT_UPI");
            order.setRazorpayOrderId(req.getRazorpayOrderId());
            order.setRazorpayPaymentId(req.getRazorpayPaymentId());
            orderRepository.save(order);

            Map<String, Object> res = new LinkedHashMap<>();
            res.put("success", false);
            res.put("paymentVerified", false);
            res.put("orderId", order.getId());
            res.put("orderCode", order.getOrderCode());
            res.put("status", order.getStatus());
            res.put("paymentStatus", order.getPaymentStatus());
            res.put("message", "Order recorded as PENDING_VERIFICATION. Awaiting Admin/Owner confirmation.");
            return res;
        }

        String payload = req.getRazorpayOrderId() + "|" + req.getRazorpayPaymentId();
        String expectedSig = hmacSha256(payload, razorpayKeySecret);
        if (!expectedSig.equals(req.getRazorpaySignature())) {
            order.setPaymentStatus("FAILED");
            orderRepository.save(order);
            throw new BadRequestException("Invalid Razorpay payment signature");
        }

        String mode = req.getPaymentMode() != null ? req.getPaymentMode() : "RAZORPAY_UPI";
        return finalizePaidOrder(order, mode, req.getRazorpayOrderId(), req.getRazorpayPaymentId(), req.getRazorpaySignature());
    }

    @Transactional
    public Map<String, Object> simulateSuccess(PaymentDtos.SimulatePaymentRequest req) {
        CustomerOrder order = orderService.getOrderById(req.getOrderId());
        String mode = req.getPaymentMode() != null && !req.getPaymentMode().isBlank()
                ? req.getPaymentMode() : "DIRECT_UPI";
        order.setPaymentStatus("PENDING_VERIFICATION");
        order.setPaymentVerified(false);
        order.setPaymentMode(mode);
        orderRepository.save(order);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("success", false);
        res.put("paymentVerified", false);
        res.put("orderId", order.getId());
        res.put("orderCode", order.getOrderCode());
        res.put("status", order.getStatus());
        res.put("paymentStatus", order.getPaymentStatus());
        res.put("monthKey", order.getMonthKey());
        res.put("message", "Payment submitted as PENDING_VERIFICATION until verified by Admin/Owner.");
        return res;
    }

    @Transactional
    public Map<String, Object> confirmCashCounter(PaymentDtos.CashConfirmRequest req) {
        CustomerOrder order = orderService.getOrderById(req.getOrderId());
        String mode = req.getPaymentMode() != null ? req.getPaymentMode().toUpperCase() : "CASH";
        String ref = req.getReferenceNote() != null ? req.getReferenceNote() : "COUNTER_" + order.getOrderCode();
        return finalizePaidOrder(order, mode, null, ref, null);
    }

    public Map<String, Object> getPaymentStatus(Long orderId) {
        CustomerOrder order = orderService.getOrderById(orderId);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("orderId", order.getId());
        res.put("orderCode", order.getOrderCode());
        res.put("status", order.getStatus());
        res.put("paymentStatus", order.getPaymentStatus());
        res.put("paymentMode", order.getPaymentMode());
        res.put("grandTotal", order.getGrandTotal());
        res.put("razorpayOrderId", order.getRazorpayOrderId());
        res.put("razorpayPaymentId", order.getRazorpayPaymentId());
        res.put("monthKey", order.getMonthKey());
        res.put("paidAt", order.getPaidAt());
        return res;
    }

    @Transactional
    public Map<String, Object> refundOrder(Long orderId, PaymentDtos.RefundRequest req) {
        CustomerOrder order = orderService.getOrderById(orderId);
        if (!"PAID".equalsIgnoreCase(order.getStatus())) {
            throw new BadRequestException("Only PAID orders can be refunded");
        }
        order.setStatus("REFUNDED");
        order.setPaymentStatus("REFUNDED");
        order.setKotStatus("NONE");
        if (req != null && req.getReason() != null) {
            order.setNotes("Refunded: " + req.getReason());
        }
        orderRepository.save(order);
        MonthlyLedgerEntry entry = ledgerService.syncOrderToLedger(order);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("orderId", order.getId());
        res.put("orderCode", order.getOrderCode());
        res.put("status", order.getStatus());
        res.put("ledgerStatus", entry.getLedgerStatus());
        return res;
    }

    @Transactional
    public Map<String, Object> handleWebhook(Map<String, Object> payload, String signature) {
        String event = String.valueOf(payload.getOrDefault("event", "unknown"));
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("received", true);
        result.put("event", event);

        if ("payment.captured".equals(event) && payload.get("razorpayOrderId") != null) {
            String rzpOrderId = String.valueOf(payload.get("razorpayOrderId"));
            String rzpPayId = String.valueOf(payload.getOrDefault("razorpayPaymentId", "pay_webhook"));
            orderRepository.findByRazorpayOrderId(rzpOrderId).ifPresent(order ->
                    finalizePaidOrder(order, "RAZORPAY_UPI", rzpOrderId, rzpPayId, signature));
        } else if ("payment.failed".equals(event) && payload.get("razorpayOrderId") != null) {
            String rzpOrderId = String.valueOf(payload.get("razorpayOrderId"));
            orderRepository.findByRazorpayOrderId(rzpOrderId).ifPresent(order -> {
                order.setPaymentStatus("FAILED");
                orderRepository.save(order);
            });
        }
        return result;
    }

    @Transactional
    public Map<String, Object> verifyOrderPayment(Long orderId, String verifiedBy) {
        CustomerOrder order = orderService.getOrderById(orderId);
        LocalDateTime now = LocalDateTime.now();
        order.setStatus("PAID");
        order.setPaymentStatus("VERIFIED");
        order.setPaymentVerified(true);
        order.setVerifiedBy(verifiedBy);
        order.setVerifiedAt(now);
        if (order.getPaidAt() == null) order.setPaidAt(now);
        if (order.getMonthKey() == null || order.getMonthKey().isBlank()) {
            order.setMonthKey(now.format(MONTH_KEY_FMT));
        }
        if ("NONE".equals(order.getKotStatus())) {
            order.setKotStatus("NEW");
        }
        if ("ORDER_PLACED".equals(order.getDeliveryStage())) {
            order.setDeliveryStage("PAYMENT_VERIFIED");
        }
        if (order.getPaymentVerifiedAt() == null) {
            order.setPaymentVerifiedAt(now);
        }
        orderRepository.save(order);
        MonthlyLedgerEntry entry = ledgerService.syncOrderToLedger(order);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("verified", true);
        res.put("orderId", order.getId());
        res.put("orderCode", order.getOrderCode());
        res.put("paymentStatus", order.getPaymentStatus());
        res.put("deliveryStage", order.getDeliveryStage());
        res.put("monthKey", order.getMonthKey());
        res.put("ledgerEntryId", entry.getId());
        return res;
    }

    private Map<String, Object> finalizePaidOrder(CustomerOrder order, String mode,
                                                  String rzpOrderId, String rzpPayId, String signature) {
        LocalDateTime now = LocalDateTime.now();
        order.setStatus("PAID");
        order.setPaymentStatus("VERIFIED");
        order.setPaymentVerified(true);
        order.setVerifiedAt(now);
        order.setPaymentMode(mode);
        order.setRazorpayOrderId(rzpOrderId);
        order.setRazorpayPaymentId(rzpPayId);
        order.setRazorpaySignature(signature);
        order.setPaidAt(now);
        order.setMonthKey(now.format(MONTH_KEY_FMT));
        if ("ORDER_PLACED".equals(order.getDeliveryStage())) {
            order.setDeliveryStage("PAYMENT_VERIFIED");
        }
        if (order.getPaymentVerifiedAt() == null) {
            order.setPaymentVerifiedAt(now);
        }
        if ("NONE".equals(order.getKotStatus())) {
            order.setKotStatus("NEW");
        }
        orderRepository.save(order);

        MonthlyLedgerEntry ledgerEntry = ledgerService.syncOrderToLedger(order);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("success", true);
        res.put("orderId", order.getId());
        res.put("orderCode", order.getOrderCode());
        res.put("status", order.getStatus());
        res.put("kotStatus", order.getKotStatus());
        res.put("monthKey", order.getMonthKey());
        res.put("paymentMode", order.getPaymentMode());
        res.put("ledgerEntryId", ledgerEntry.getId());
        return res;
    }

    private boolean isPlaceholderKey() {
        return razorpayKeyId == null || razorpayKeyId.contains("XXXX") || razorpayKeySecret.contains("XXXX");
    }

    private String hmacSha256(String data, String secret) {
        try {
            Mac sha256Hmac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256Hmac.init(secretKey);
            byte[] hash = sha256Hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (Exception e) {
            throw new RuntimeException("HMAC calculation failed", e);
        }
    }
}
