package com.example.demo.controller;

import com.example.demo.dto.PaymentDtos;
import com.example.demo.service.AuthService;
import com.example.demo.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final AuthService authService;

    public PaymentController(PaymentService paymentService, AuthService authService) {
        this.paymentService = paymentService;
        this.authService = authService;
    }

    // 26. POST /api/payments/razorpay/create-order
    @PostMapping("/razorpay/create-order")
    public Map<String, Object> createRazorpayOrder(@Valid @RequestBody PaymentDtos.RazorpayCreateOrderRequest request) {
        return paymentService.createRazorpayOrder(request.getOrderId());
    }

    // 27. POST /api/payments/razorpay/verify
    @PostMapping("/razorpay/verify")
    public Map<String, Object> verifyRazorpay(@Valid @RequestBody PaymentDtos.RazorpayVerifyRequest request) {
        return paymentService.verifyRazorpayPayment(request);
    }

    // 28. POST /api/payments/simulate-success
    @PostMapping("/simulate-success")
    public Map<String, Object> simulateSuccess(@Valid @RequestBody PaymentDtos.SimulatePaymentRequest request) {
        return paymentService.simulateSuccess(request);
    }

    // 29. POST /api/payments/cash-counter/confirm
    @PostMapping("/cash-counter/confirm")
    public Map<String, Object> confirmCashCounter(@Valid @RequestBody PaymentDtos.CashConfirmRequest request) {
        return paymentService.confirmCashCounter(request);
    }

    // 30. GET /api/payments/{orderId}/status
    @GetMapping("/{orderId}/status")
    public Map<String, Object> getPaymentStatus(@PathVariable Long orderId) {
        return paymentService.getPaymentStatus(orderId);
    }

    // 31. POST /api/payments/{orderId}/refund
    @PostMapping("/{orderId}/refund")
    public Map<String, Object> refundOrder(
            @PathVariable Long orderId,
            @RequestBody(required = false) PaymentDtos.RefundRequest request) {
        return paymentService.refundOrder(orderId, request);
    }

    // 32. POST /api/payments/webhook/razorpay
    @PostMapping("/webhook/razorpay")
    public Map<String, Object> razorpayWebhook(
            @RequestBody Map<String, Object> payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        return paymentService.handleWebhook(payload, signature);
    }

    // PATCH /api/payments/{orderId}/verify
    @PatchMapping("/{orderId}/verify")
    public Map<String, Object> verifyOrderPayment(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long orderId) {
        AuthService.Claims claims = authService.requireRole(authHeader, "ADMIN", "OWNER");
        return paymentService.verifyOrderPayment(orderId, claims.username());
    }
}
