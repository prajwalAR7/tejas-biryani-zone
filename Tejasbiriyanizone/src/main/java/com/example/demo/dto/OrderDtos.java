package com.example.demo.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

public class OrderDtos {

    @Data
    public static class CreateOrderRequest {
        private Long customerId;

        @NotBlank(message = "Customer name is required")
        private String customerName;

        @NotBlank(message = "Customer phone is required")
        private String customerPhone;

        @NotBlank(message = "Order type is required (DINE_IN, TAKEAWAY, DELIVERY)")
        private String orderType;

        private String deliveryAddress;
        private Double latitude;
        private Double longitude;
        private String locationNotes;
        private String deliveryPinLabel;
        private String tableNumber;
        private String promoCode;
        private String notes;

        @NotEmpty(message = "Order must contain at least one item")
        @Valid
        private List<CartDtos.CartItemRequest> items;
    }

    @Data
    public static class ManualBillRequest {
        @NotBlank(message = "Customer name is required")
        private String customerName;

        @NotBlank(message = "Customer phone is required")
        private String customerPhone;

        @NotBlank(message = "Order type is required (DINE_IN, TAKEAWAY, DELIVERY)")
        private String orderType;

        private String deliveryAddress;
        private Double latitude;
        private Double longitude;
        private String locationNotes;
        private String deliveryPinLabel;
        private String tableNumber;

        @Valid
        private List<CartDtos.CartItemRequest> items;

        private BigDecimal customAmount;
        private String customDescription;

        @NotBlank(message = "Payment mode is required (CASH, DIRECT_UPI, CARD)")
        private String paymentMode = "CASH";

        private boolean paymentVerified = true;
        private String notes;
    }

    @Data
    public static class DeliveryStageRequest {
        @NotBlank(message = "deliveryStage is required")
        private String deliveryStage;
        private Long deliveryBoyId;
        private String notes;
    }
}
