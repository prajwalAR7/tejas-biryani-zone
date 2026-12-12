package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

public class PaymentDtos {

    @Data
    public static class RazorpayCreateOrderRequest {
        @NotNull(message = "orderId is required")
        private Long orderId;
    }

    @Data
    public static class RazorpayVerifyRequest {
        @NotNull(message = "orderId is required")
        private Long orderId;

        @NotBlank(message = "razorpayOrderId is required")
        private String razorpayOrderId;

        @NotBlank(message = "razorpayPaymentId is required")
        private String razorpayPaymentId;

        @NotBlank(message = "razorpaySignature is required")
        private String razorpaySignature;

        private String paymentMode = "RAZORPAY_UPI";
    }

    @Data
    public static class SimulatePaymentRequest {
        @NotNull(message = "orderId is required")
        private Long orderId;
        private String paymentMode;
    }

    @Data
    public static class CashConfirmRequest {
        @NotNull(message = "orderId is required")
        private Long orderId;
        private String paymentMode = "CASH"; // CASH or UPI_COUNTER
        private String referenceNote;
    }

    @Data
    public static class RefundRequest {
        private String reason;
    }
}
