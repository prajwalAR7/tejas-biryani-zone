package com.example.demo.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

public class OrderDtos {

    @Data
    public static class CreateOrderRequest {
        @NotBlank(message = "Customer name is required")
        private String customerName;

        @NotBlank(message = "Customer phone is required")
        private String customerPhone;

        @NotBlank(message = "Order type is required (DINE_IN, TAKEAWAY, DELIVERY)")
        private String orderType;

        private String deliveryAddress;
        private String tableNumber;
        private String promoCode;
        private String notes;

        @NotEmpty(message = "Order must contain at least one item")
        @Valid
        private List<CartDtos.CartItemRequest> items;
    }
}
