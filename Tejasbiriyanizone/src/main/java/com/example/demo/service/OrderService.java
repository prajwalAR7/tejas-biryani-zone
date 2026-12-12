package com.example.demo.service;

import com.example.demo.dto.CartDtos;
import com.example.demo.dto.OrderDtos;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.CustomerOrder;
import com.example.demo.entity.OrderItem;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.repository.CustomerOrderRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private static final DateTimeFormatter ORDER_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final DateTimeFormatter MONTH_KEY_FMT = DateTimeFormatter.ofPattern("MMM-yyyy", Locale.ENGLISH);

    private final CustomerOrderRepository orderRepository;
    private final AppUserRepository userRepository;
    private final CartService cartService;
    private final LedgerService ledgerService;
    private final NotificationService notificationService;

    public OrderService(CustomerOrderRepository orderRepository, AppUserRepository userRepository,
                        CartService cartService, LedgerService ledgerService,
                        NotificationService notificationService) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.cartService = cartService;
        this.ledgerService = ledgerService;
        this.notificationService = notificationService;
    }

    @Value("${tejas.branch.name:Tejas Biryani Zone}")
    private String branchName;

    @Value("${tejas.branch.address:No. 35, 8th Cross, Vignana Nagar, Bengaluru - 560075}")
    private String branchAddress;

    @Value("${tejas.branch.phone:+91-98450-12345}")
    private String branchPhone;

    @Value("${tejas.branch.gstin:29AABCT1234F1Z5}")
    private String branchGstin;

    @Transactional
    public CustomerOrder createOrder(OrderDtos.CreateOrderRequest request) {
        CartDtos.CartQuoteResponse quote = cartService.calculateQuote(CartDtos.CartQuoteRequest.builder()
                .items(request.getItems())
                .orderType(request.getOrderType())
                .promoCode(request.getPromoCode())
                .build());

        if ("DELIVERY".equals(quote.getOrderType())
                && (request.getDeliveryAddress() == null || request.getDeliveryAddress().isBlank())) {
            throw new BadRequestException("Delivery address is required for DELIVERY orders");
        }

        LocalDateTime now = LocalDateTime.now();
        String orderCode = generateOrderCode(now);

        CustomerOrder order = CustomerOrder.builder()
                .orderCode(orderCode)
                .customerId(request.getCustomerId())
                .customerName(request.getCustomerName().trim())
                .customerPhone(request.getCustomerPhone().trim())
                .deliveryAddress(request.getDeliveryAddress())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .locationNotes(request.getLocationNotes())
                .deliveryPinLabel(request.getDeliveryPinLabel())
                .tableNumber(request.getTableNumber())
                .orderType(quote.getOrderType())
                .status("PENDING")
                .kotStatus("NONE")
                .estimatedPrepMinutes(quote.isContainsOnlyTestItem() ? 5 : 20)
                .promoCode(quote.isPromoApplied() ? quote.getPromoCode() : null)
                .subtotal(quote.getSubtotal())
                .discountAmount(quote.getDiscountAmount())
                .packagingFee(quote.getPackagingFee())
                .deliveryFee(quote.getDeliveryFee())
                .gstAmount(quote.getGstAmount())
                .grandTotal(quote.getGrandTotal())
                .paymentStatus("PENDING_VERIFICATION")
                .paymentVerified(false)
                .deliveryStage("ORDER_PLACED")
                .placedAt(now)
                .monthKey(now.format(MONTH_KEY_FMT))
                .notes(request.getNotes())
                .createdAt(now)
                .build();

        for (CartDtos.QuotedLineItem qi : quote.getItems()) {
            order.addItem(OrderItem.builder()
                    .menuItemId(qi.getMenuItemId())
                    .itemName(qi.getItemName())
                    .variantName(qi.getVariantName())
                    .quantity(qi.getQuantity())
                    .unitPrice(qi.getUnitPrice())
                    .lineTotal(qi.getLineTotal())
                    .gstAmount(qi.getGstAmount())
                    .spicePreference(qi.getSpicePreference())
                    .isTestItem(qi.isTestItem())
                    .build());
        }

        CustomerOrder saved = orderRepository.save(order);
        notificationService.notifyOwnerAndAdmin(saved);
        return saved;
    }

    @Transactional
    public CustomerOrder createManualBill(OrderDtos.ManualBillRequest req, String createdByUsername) {
        LocalDateTime now = LocalDateTime.now();
        String orderCode = generateOrderCode(now);
        String orderType = req.getOrderType() != null ? req.getOrderType().trim().toUpperCase() : "TAKEAWAY";
        String paymentMode = req.getPaymentMode() != null ? req.getPaymentMode().trim().toUpperCase() : "CASH";

        BigDecimal subtotal;
        BigDecimal packagingFee = BigDecimal.ZERO;
        BigDecimal deliveryFee = BigDecimal.ZERO;
        BigDecimal gstAmount;
        BigDecimal grandTotal;
        List<OrderItem> lineItems = new ArrayList<>();

        if (req.getItems() != null && !req.getItems().isEmpty()) {
            CartDtos.CartQuoteResponse quote = cartService.calculateQuote(CartDtos.CartQuoteRequest.builder()
                    .items(req.getItems())
                    .orderType(orderType)
                    .build());
            subtotal = quote.getSubtotal();
            packagingFee = quote.getPackagingFee();
            deliveryFee = quote.getDeliveryFee();
            gstAmount = quote.getGstAmount();
            grandTotal = quote.getGrandTotal();
            for (CartDtos.QuotedLineItem qi : quote.getItems()) {
                lineItems.add(OrderItem.builder()
                        .menuItemId(qi.getMenuItemId())
                        .itemName(qi.getItemName())
                        .variantName(qi.getVariantName())
                        .quantity(qi.getQuantity())
                        .unitPrice(qi.getUnitPrice())
                        .lineTotal(qi.getLineTotal())
                        .gstAmount(qi.getGstAmount())
                        .spicePreference(qi.getSpicePreference())
                        .isTestItem(qi.isTestItem())
                        .build());
            }
        } else if (req.getCustomAmount() != null && req.getCustomAmount().compareTo(BigDecimal.ZERO) > 0) {
            subtotal = req.getCustomAmount().setScale(2, RoundingMode.HALF_UP);
            boolean isOneRupee = subtotal.compareTo(new BigDecimal("1.00")) == 0;
            gstAmount = isOneRupee ? BigDecimal.ZERO : subtotal.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP);
            grandTotal = subtotal.add(gstAmount);
            lineItems.add(OrderItem.builder()
                    .menuItemId(0L)
                    .itemName(req.getCustomDescription() != null && !req.getCustomDescription().isBlank()
                            ? req.getCustomDescription().trim() : "Walk-in Manual Bill")
                    .variantName("Standard")
                    .quantity(1)
                    .unitPrice(subtotal)
                    .lineTotal(subtotal)
                    .gstAmount(gstAmount)
                    .spicePreference("NA")
                    .isTestItem(isOneRupee)
                    .build());
        } else {
            throw new BadRequestException("Provide either menu items or a valid customAmount");
        }

        boolean verified = req.isPaymentVerified();
        CustomerOrder order = CustomerOrder.builder()
                .orderCode(orderCode)
                .customerName(req.getCustomerName().trim())
                .customerPhone(req.getCustomerPhone().trim())
                .deliveryAddress(req.getDeliveryAddress())
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .locationNotes(req.getLocationNotes())
                .deliveryPinLabel(req.getDeliveryPinLabel())
                .tableNumber(req.getTableNumber())
                .orderType(orderType)
                .status(verified ? "PAID" : "PENDING")
                .kotStatus(verified ? "NEW" : "NONE")
                .estimatedPrepMinutes(15)
                .subtotal(subtotal)
                .discountAmount(BigDecimal.ZERO)
                .packagingFee(packagingFee)
                .deliveryFee(deliveryFee)
                .gstAmount(gstAmount)
                .grandTotal(grandTotal)
                .paymentStatus(verified ? "VERIFIED" : "PENDING")
                .paymentVerified(verified)
                .verifiedBy(verified ? createdByUsername : null)
                .verifiedAt(verified ? now : null)
                .isManualBill(true)
                .paymentMode(paymentMode)
                .monthKey(now.format(MONTH_KEY_FMT))
                .deliveryStage(verified ? "PAYMENT_VERIFIED" : "ORDER_PLACED")
                .placedAt(now)
                .paymentVerifiedAt(verified ? now : null)
                .notes(req.getNotes())
                .createdAt(now)
                .paidAt(verified ? now : null)
                .build();

        lineItems.forEach(order::addItem);
        CustomerOrder saved = orderRepository.save(order);
        notificationService.notifyOwnerAndAdmin(saved);
        if (verified) {
            ledgerService.syncOrderToLedger(saved);
        }
        return saved;
    }

    @Transactional
    public CustomerOrder updateDeliveryStage(Long orderId, OrderDtos.DeliveryStageRequest req) {
        CustomerOrder order = getOrderById(orderId);
        String stage = req.getDeliveryStage().trim().toUpperCase();
        List<String> allowed = List.of("ORDER_PLACED", "PAYMENT_VERIFIED", "PACKING_DONE", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED");
        if (!allowed.contains(stage)) {
            throw new BadRequestException("Invalid deliveryStage: " + stage);
        }

        LocalDateTime now = LocalDateTime.now();
        order.setDeliveryStage(stage);
        switch (stage) {
            case "PAYMENT_VERIFIED" -> {
                order.setPaymentVerified(true);
                order.setPaymentStatus("VERIFIED");
                if (order.getPaymentVerifiedAt() == null) order.setPaymentVerifiedAt(now);
            }
            case "PACKING_DONE" -> {
                if (order.getPackingDoneAt() == null) order.setPackingDoneAt(now);
                order.setKotStatus("READY");
            }
            case "OUT_FOR_DELIVERY" -> {
                if (order.getPackingDoneAt() == null) order.setPackingDoneAt(now);
                if (order.getOutForDeliveryAt() == null) order.setOutForDeliveryAt(now);
                order.setKotStatus("COMPLETED");
            }
            case "DELIVERED" -> {
                if (order.getDeliveredAt() == null) order.setDeliveredAt(now);
                order.setKotStatus("COMPLETED");
            }
            case "CANCELLED" -> {
                order.setStatus("CANCELLED");
                order.setKotStatus("NONE");
            }
        }

        if (req.getDeliveryBoyId() != null) {
            AppUser rider = userRepository.findById(req.getDeliveryBoyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Delivery boy not found: " + req.getDeliveryBoyId()));
            order.setAssignedDeliveryBoyId(rider.getId());
            order.setAssignedDeliveryBoyName(rider.getFullName());
        }
        if (req.getNotes() != null && !req.getNotes().isBlank()) {
            order.setNotes(req.getNotes());
        }

        return orderRepository.save(order);
    }

    public List<CustomerOrder> listOrders(String status, String monthKey, String orderType, String phone) {
        return orderRepository.findAll().stream()
                .filter(o -> status == null || status.isBlank() || o.getStatus().equalsIgnoreCase(status.trim()))
                .filter(o -> monthKey == null || monthKey.isBlank() || monthKey.trim().equalsIgnoreCase(o.getMonthKey()))
                .filter(o -> orderType == null || orderType.isBlank() || o.getOrderType().equalsIgnoreCase(orderType.trim()))
                .filter(o -> phone == null || phone.isBlank() || o.getCustomerPhone().contains(phone.trim()))
                .sorted(Comparator.comparing(CustomerOrder::getCreatedAt).reversed())
                .collect(Collectors.toList());
    }

    public CustomerOrder getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
    }

    public CustomerOrder getOrderByCode(String orderCode) {
        return orderRepository.findByOrderCodeIgnoreCase(orderCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with code: " + orderCode));
    }

    public List<CustomerOrder> getOrdersByPhone(String phone) {
        return orderRepository.findByCustomerPhoneOrderByCreatedAtDesc(phone.trim());
    }

    @Transactional
    public CustomerOrder cancelOrder(Long id) {
        CustomerOrder order = getOrderById(id);
        if ("PAID".equalsIgnoreCase(order.getStatus())) {
            throw new BadRequestException("Cannot cancel a PAID order. Use refund endpoint instead.");
        }
        order.setStatus("CANCELLED");
        order.setDeliveryStage("CANCELLED");
        order.setKotStatus("NONE");
        return orderRepository.save(order);
    }

    public CartDtos.CartQuoteResponse repeatOrder(Long id) {
        CustomerOrder old = getOrderById(id);
        List<CartDtos.CartItemRequest> items = old.getItems().stream()
                .map(i -> CartDtos.CartItemRequest.builder()
                        .menuItemId(i.getMenuItemId())
                        .variantName(i.getVariantName())
                        .quantity(i.getQuantity())
                        .spicePreference(i.getSpicePreference())
                        .build())
                .toList();

        return cartService.calculateQuote(CartDtos.CartQuoteRequest.builder()
                .items(items)
                .orderType(old.getOrderType())
                .build());
    }

    public Map<String, Object> getDigitalReceipt(Long id) {
        CustomerOrder order = getOrderById(id);
        Map<String, Object> receipt = new LinkedHashMap<>();
        receipt.put("restaurant", branchName);
        receipt.put("address", branchAddress);
        receipt.put("phone", branchPhone);
        receipt.put("gstin", branchGstin);
        receipt.put("orderId", order.getId());
        receipt.put("orderCode", order.getOrderCode());
        receipt.put("orderType", order.getOrderType());
        receipt.put("status", order.getStatus());
        receipt.put("kotStatus", order.getKotStatus());
        receipt.put("deliveryStage", order.getDeliveryStage());
        receipt.put("paymentStatus", order.getPaymentStatus());
        receipt.put("paymentVerified", order.isPaymentVerified());
        receipt.put("paymentMode", order.getPaymentMode());
        receipt.put("customerName", order.getCustomerName());
        receipt.put("customerPhone", order.getCustomerPhone());
        receipt.put("deliveryAddress", order.getDeliveryAddress());
        receipt.put("createdAt", order.getCreatedAt());
        receipt.put("paidAt", order.getPaidAt());
        receipt.put("monthKey", order.getMonthKey());
        receipt.put("items", order.getItems());
        receipt.put("subtotal", order.getSubtotal());
        receipt.put("discountAmount", order.getDiscountAmount());
        receipt.put("packagingFee", order.getPackagingFee());
        receipt.put("deliveryFee", order.getDeliveryFee());
        receipt.put("gstAmount", order.getGstAmount());
        receipt.put("grandTotal", order.getGrandTotal());
        return receipt;
    }

    public List<String> getDistinctMonths() {
        return orderRepository.findDistinctMonthKeys();
    }

    @Transactional
    public void deleteOrder(Long id) {
        CustomerOrder order = getOrderById(id);
        orderRepository.delete(order);
    }

    private String generateOrderCode(LocalDateTime now) {
        long seq = orderRepository.count() + 1;
        return String.format("TBZ-%s-%03d", now.format(ORDER_DATE_FMT), seq);
    }
}
