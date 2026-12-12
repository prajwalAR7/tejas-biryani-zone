package com.example.demo.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.math.BigDecimal;
import java.util.List;

public class OrderDtos {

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

        public Long getCustomerId() { return customerId; }
        public void setCustomerId(Long customerId) { this.customerId = customerId; }
        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }
        public String getCustomerPhone() { return customerPhone; }
        public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
        public String getOrderType() { return orderType; }
        public void setOrderType(String orderType) { this.orderType = orderType; }
        public String getDeliveryAddress() { return deliveryAddress; }
        public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public String getLocationNotes() { return locationNotes; }
        public void setLocationNotes(String locationNotes) { this.locationNotes = locationNotes; }
        public String getDeliveryPinLabel() { return deliveryPinLabel; }
        public void setDeliveryPinLabel(String deliveryPinLabel) { this.deliveryPinLabel = deliveryPinLabel; }
        public String getTableNumber() { return tableNumber; }
        public void setTableNumber(String tableNumber) { this.tableNumber = tableNumber; }
        public String getPromoCode() { return promoCode; }
        public void setPromoCode(String promoCode) { this.promoCode = promoCode; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public List<CartDtos.CartItemRequest> getItems() { return items; }
        public void setItems(List<CartDtos.CartItemRequest> items) { this.items = items; }
    }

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

        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }
        public String getCustomerPhone() { return customerPhone; }
        public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
        public String getOrderType() { return orderType; }
        public void setOrderType(String orderType) { this.orderType = orderType; }
        public String getDeliveryAddress() { return deliveryAddress; }
        public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public String getLocationNotes() { return locationNotes; }
        public void setLocationNotes(String locationNotes) { this.locationNotes = locationNotes; }
        public String getDeliveryPinLabel() { return deliveryPinLabel; }
        public void setDeliveryPinLabel(String deliveryPinLabel) { this.deliveryPinLabel = deliveryPinLabel; }
        public String getTableNumber() { return tableNumber; }
        public void setTableNumber(String tableNumber) { this.tableNumber = tableNumber; }
        public List<CartDtos.CartItemRequest> getItems() { return items; }
        public void setItems(List<CartDtos.CartItemRequest> items) { this.items = items; }
        public BigDecimal getCustomAmount() { return customAmount; }
        public void setCustomAmount(BigDecimal customAmount) { this.customAmount = customAmount; }
        public String getCustomDescription() { return customDescription; }
        public void setCustomDescription(String customDescription) { this.customDescription = customDescription; }
        public String getPaymentMode() { return paymentMode; }
        public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
        public boolean isPaymentVerified() { return paymentVerified; }
        public void setPaymentVerified(boolean paymentVerified) { this.paymentVerified = paymentVerified; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class DeliveryStageRequest {
        @NotBlank(message = "deliveryStage is required")
        private String deliveryStage;
        private Long deliveryBoyId;
        private String notes;

        public String getDeliveryStage() { return deliveryStage; }
        public void setDeliveryStage(String deliveryStage) { this.deliveryStage = deliveryStage; }
        public Long getDeliveryBoyId() { return deliveryBoyId; }
        public void setDeliveryBoyId(Long deliveryBoyId) { this.deliveryBoyId = deliveryBoyId; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }
}
