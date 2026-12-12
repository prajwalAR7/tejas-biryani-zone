package com.example.demo.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public class CartDtos {

    public static class CartItemRequest {
        @NotNull(message = "menuItemId is required")
        private Long menuItemId;

        private String variantName;

        @NotNull
        @Min(value = 1, message = "Quantity must be at least 1")
        private Integer quantity;

        private String spicePreference = "MEDIUM";

        public CartItemRequest() {}

        public Long getMenuItemId() { return menuItemId; }
        public void setMenuItemId(Long menuItemId) { this.menuItemId = menuItemId; }
        public String getVariantName() { return variantName; }
        public void setVariantName(String variantName) { this.variantName = variantName; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
        public String getSpicePreference() { return spicePreference; }
        public void setSpicePreference(String spicePreference) { this.spicePreference = spicePreference; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final CartItemRequest r = new CartItemRequest();
            public Builder menuItemId(Long v) { r.menuItemId = v; return this; }
            public Builder variantName(String v) { r.variantName = v; return this; }
            public Builder quantity(Integer v) { r.quantity = v; return this; }
            public Builder spicePreference(String v) { r.spicePreference = v; return this; }
            public CartItemRequest build() { return r; }
        }
    }

    public static class CartQuoteRequest {
        @NotEmpty(message = "Cart items cannot be empty")
        @Valid
        private List<CartItemRequest> items;

        private String orderType = "TAKEAWAY";
        private String promoCode;

        public CartQuoteRequest() {}

        public List<CartItemRequest> getItems() { return items; }
        public void setItems(List<CartItemRequest> items) { this.items = items; }
        public String getOrderType() { return orderType; }
        public void setOrderType(String orderType) { this.orderType = orderType; }
        public String getPromoCode() { return promoCode; }
        public void setPromoCode(String promoCode) { this.promoCode = promoCode; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final CartQuoteRequest r = new CartQuoteRequest();
            public Builder items(List<CartItemRequest> v) { r.items = v; return this; }
            public Builder orderType(String v) { r.orderType = v; return this; }
            public Builder promoCode(String v) { r.promoCode = v; return this; }
            public CartQuoteRequest build() { return r; }
        }
    }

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

        public QuotedLineItem() {}

        public Long getMenuItemId() { return menuItemId; }
        public void setMenuItemId(Long menuItemId) { this.menuItemId = menuItemId; }
        public String getItemName() { return itemName; }
        public void setItemName(String itemName) { this.itemName = itemName; }
        public String getVariantName() { return variantName; }
        public void setVariantName(String variantName) { this.variantName = variantName; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
        public BigDecimal getUnitPrice() { return unitPrice; }
        public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
        public BigDecimal getLineTotal() { return lineTotal; }
        public void setLineTotal(BigDecimal lineTotal) { this.lineTotal = lineTotal; }
        public BigDecimal getGstAmount() { return gstAmount; }
        public void setGstAmount(BigDecimal gstAmount) { this.gstAmount = gstAmount; }
        public String getSpicePreference() { return spicePreference; }
        public void setSpicePreference(String spicePreference) { this.spicePreference = spicePreference; }
        public boolean isTestItem() { return isTestItem; }
        public void setTestItem(boolean testItem) { isTestItem = testItem; }
        public boolean isZeroGst() { return zeroGst; }
        public void setZeroGst(boolean zeroGst) { this.zeroGst = zeroGst; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final QuotedLineItem q = new QuotedLineItem();
            public Builder menuItemId(Long v) { q.menuItemId = v; return this; }
            public Builder itemName(String v) { q.itemName = v; return this; }
            public Builder variantName(String v) { q.variantName = v; return this; }
            public Builder quantity(Integer v) { q.quantity = v; return this; }
            public Builder unitPrice(BigDecimal v) { q.unitPrice = v; return this; }
            public Builder lineTotal(BigDecimal v) { q.lineTotal = v; return this; }
            public Builder gstAmount(BigDecimal v) { q.gstAmount = v; return this; }
            public Builder spicePreference(String v) { q.spicePreference = v; return this; }
            public Builder isTestItem(boolean v) { q.isTestItem = v; return this; }
            public Builder zeroGst(boolean v) { q.zeroGst = v; return this; }
            public QuotedLineItem build() { return q; }
        }
    }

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

        public CartQuoteResponse() {}

        public List<QuotedLineItem> getItems() { return items; }
        public void setItems(List<QuotedLineItem> items) { this.items = items; }
        public String getOrderType() { return orderType; }
        public void setOrderType(String orderType) { this.orderType = orderType; }
        public String getPromoCode() { return promoCode; }
        public void setPromoCode(String promoCode) { this.promoCode = promoCode; }
        public boolean isPromoApplied() { return promoApplied; }
        public void setPromoApplied(boolean promoApplied) { this.promoApplied = promoApplied; }
        public String getPromoMessage() { return promoMessage; }
        public void setPromoMessage(String promoMessage) { this.promoMessage = promoMessage; }
        public BigDecimal getSubtotal() { return subtotal; }
        public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }
        public BigDecimal getDiscountAmount() { return discountAmount; }
        public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }
        public BigDecimal getPackagingFee() { return packagingFee; }
        public void setPackagingFee(BigDecimal packagingFee) { this.packagingFee = packagingFee; }
        public BigDecimal getDeliveryFee() { return deliveryFee; }
        public void setDeliveryFee(BigDecimal deliveryFee) { this.deliveryFee = deliveryFee; }
        public BigDecimal getGstAmount() { return gstAmount; }
        public void setGstAmount(BigDecimal gstAmount) { this.gstAmount = gstAmount; }
        public BigDecimal getGrandTotal() { return grandTotal; }
        public void setGrandTotal(BigDecimal grandTotal) { this.grandTotal = grandTotal; }
        public boolean isContainsOnlyTestItem() { return containsOnlyTestItem; }
        public void setContainsOnlyTestItem(boolean containsOnlyTestItem) { this.containsOnlyTestItem = containsOnlyTestItem; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final CartQuoteResponse r = new CartQuoteResponse();
            public Builder items(List<QuotedLineItem> v) { r.items = v; return this; }
            public Builder orderType(String v) { r.orderType = v; return this; }
            public Builder promoCode(String v) { r.promoCode = v; return this; }
            public Builder promoApplied(boolean v) { r.promoApplied = v; return this; }
            public Builder promoMessage(String v) { r.promoMessage = v; return this; }
            public Builder subtotal(BigDecimal v) { r.subtotal = v; return this; }
            public Builder discountAmount(BigDecimal v) { r.discountAmount = v; return this; }
            public Builder packagingFee(BigDecimal v) { r.packagingFee = v; return this; }
            public Builder deliveryFee(BigDecimal v) { r.deliveryFee = v; return this; }
            public Builder gstAmount(BigDecimal v) { r.gstAmount = v; return this; }
            public Builder grandTotal(BigDecimal v) { r.grandTotal = v; return this; }
            public Builder containsOnlyTestItem(boolean v) { r.containsOnlyTestItem = v; return this; }
            public CartQuoteResponse build() { return r; }
        }
    }

    public static class PromoRequest {
        @NotEmpty
        @Valid
        private List<CartItemRequest> items;
        private String orderType = "TAKEAWAY";
        private String promoCode;

        public List<CartItemRequest> getItems() { return items; }
        public void setItems(List<CartItemRequest> items) { this.items = items; }
        public String getOrderType() { return orderType; }
        public void setOrderType(String orderType) { this.orderType = orderType; }
        public String getPromoCode() { return promoCode; }
        public void setPromoCode(String promoCode) { this.promoCode = promoCode; }
    }

    public static class ChargesConfigRequest {
        private BigDecimal gstRatePercent;
        private BigDecimal packagingFee;
        private BigDecimal deliveryFee;
        private BigDecimal freeDeliveryThreshold;
        private BigDecimal minDeliveryOrder;
        private Integer deliveryRadiusKm;

        public BigDecimal getGstRatePercent() { return gstRatePercent; }
        public void setGstRatePercent(BigDecimal gstRatePercent) { this.gstRatePercent = gstRatePercent; }
        public BigDecimal getPackagingFee() { return packagingFee; }
        public void setPackagingFee(BigDecimal packagingFee) { this.packagingFee = packagingFee; }
        public BigDecimal getDeliveryFee() { return deliveryFee; }
        public void setDeliveryFee(BigDecimal deliveryFee) { this.deliveryFee = deliveryFee; }
        public BigDecimal getFreeDeliveryThreshold() { return freeDeliveryThreshold; }
        public void setFreeDeliveryThreshold(BigDecimal freeDeliveryThreshold) { this.freeDeliveryThreshold = freeDeliveryThreshold; }
        public BigDecimal getMinDeliveryOrder() { return minDeliveryOrder; }
        public void setMinDeliveryOrder(BigDecimal minDeliveryOrder) { this.minDeliveryOrder = minDeliveryOrder; }
        public Integer getDeliveryRadiusKm() { return deliveryRadiusKm; }
        public void setDeliveryRadiusKm(Integer deliveryRadiusKm) { this.deliveryRadiusKm = deliveryRadiusKm; }
    }
}
