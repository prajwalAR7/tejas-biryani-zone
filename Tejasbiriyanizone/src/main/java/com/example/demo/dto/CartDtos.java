package com.example.demo.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

public class CartDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CartItemRequest {
        @NotNull(message = "menuItemId is required")
        private Long menuItemId;

        private String variantName;

        @NotNull
        @Min(value = 1, message = "Quantity must be at least 1")
        private Integer quantity;

        private String spicePreference = "MEDIUM";
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CartQuoteRequest {
        @NotEmpty(message = "Cart items cannot be empty")
        @Valid
        private List<CartItemRequest> items;

        private String orderType = "TAKEAWAY"; // DINE_IN, TAKEAWAY, DELIVERY
        private String promoCode;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuotedLineItem {
        private Long menuItemId;
        private String itemName;
        private String variantName;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;
        private BigDecimal gstAmount;
        private String spicePreference;
        private boolean isTestItem;
        private boolean zeroGst;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CartQuoteResponse {
        private List<QuotedLineItem> items;
        private String orderType;
        private String promoCode;
        private boolean promoApplied;
        private String promoMessage;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal packagingFee;
        private BigDecimal deliveryFee;
        private BigDecimal gstAmount;
        private BigDecimal grandTotal;
        private boolean containsOnlyTestItem;
    }

    @Data
    public static class PromoRequest {
        @NotEmpty
        @Valid
        private List<CartItemRequest> items;
        private String orderType = "TAKEAWAY";
        private String promoCode;
    }

    @Data
    public static class ChargesConfigRequest {
        private BigDecimal gstRatePercent;
        private BigDecimal packagingFee;
        private BigDecimal deliveryFee;
        private BigDecimal freeDeliveryThreshold;
        private BigDecimal minDeliveryOrder;
        private Integer deliveryRadiusKm;
    }
}
