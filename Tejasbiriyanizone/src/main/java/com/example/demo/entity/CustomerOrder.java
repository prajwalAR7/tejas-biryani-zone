package com.example.demo.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "customer_orders")
public class CustomerOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String orderCode;

    private Long customerId;

    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String customerPhone;

    @Column(length = 500)
    private String deliveryAddress;

    private Double latitude;
    private Double longitude;

    @Column(length = 300)
    private String locationNotes;

    private String deliveryPinLabel;
    private String tableNumber;

    @Column(nullable = false)
    private String orderType;

    @Column(nullable = false)
    private String status = "PENDING";

    @Column(nullable = false)
    private String kotStatus = "NONE";

    private Integer estimatedPrepMinutes = 20;
    private String promoCode;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal packagingFee = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal deliveryFee = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal gstAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal grandTotal;

    @Column(nullable = false)
    private String paymentStatus = "PENDING";

    @Column(nullable = false)
    private boolean paymentVerified = false;

    private String verifiedBy;
    private LocalDateTime verifiedAt;

    @Column(nullable = false)
    private boolean isManualBill = false;

    private String paymentMode;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    private String monthKey;

    @Column(nullable = false)
    private String deliveryStage = "ORDER_PLACED";

    private LocalDateTime placedAt;
    private LocalDateTime paymentVerifiedAt;
    private LocalDateTime packingDoneAt;
    private LocalDateTime outForDeliveryAt;
    private LocalDateTime deliveredAt;

    private Long assignedDeliveryBoyId;
    private String assignedDeliveryBoyName;
    private Double riderLat;
    private Double riderLng;
    private Double riderHeading;
    private Double riderSpeed;
    private LocalDateTime riderLastUpdatedAt;

    @Column(nullable = false)
    private boolean alertRead = false;

    @Column(length = 500)
    private String notes;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime paidAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<OrderItem> items = new ArrayList<>();

    public CustomerOrder() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getOrderCode() { return orderCode; }
    public void setOrderCode(String orderCode) { this.orderCode = orderCode; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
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
    public String getOrderType() { return orderType; }
    public void setOrderType(String orderType) { this.orderType = orderType; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getKotStatus() { return kotStatus; }
    public void setKotStatus(String kotStatus) { this.kotStatus = kotStatus; }
    public Integer getEstimatedPrepMinutes() { return estimatedPrepMinutes; }
    public void setEstimatedPrepMinutes(Integer estimatedPrepMinutes) { this.estimatedPrepMinutes = estimatedPrepMinutes; }
    public String getPromoCode() { return promoCode; }
    public void setPromoCode(String promoCode) { this.promoCode = promoCode; }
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
    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
    public boolean isPaymentVerified() { return paymentVerified; }
    public void setPaymentVerified(boolean paymentVerified) { this.paymentVerified = paymentVerified; }
    public String getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(String verifiedBy) { this.verifiedBy = verifiedBy; }
    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }
    public boolean isManualBill() { return isManualBill; }
    public void setManualBill(boolean manualBill) { isManualBill = manualBill; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public String getRazorpayOrderId() { return razorpayOrderId; }
    public void setRazorpayOrderId(String razorpayOrderId) { this.razorpayOrderId = razorpayOrderId; }
    public String getRazorpayPaymentId() { return razorpayPaymentId; }
    public void setRazorpayPaymentId(String razorpayPaymentId) { this.razorpayPaymentId = razorpayPaymentId; }
    public String getRazorpaySignature() { return razorpaySignature; }
    public void setRazorpaySignature(String razorpaySignature) { this.razorpaySignature = razorpaySignature; }
    public String getMonthKey() { return monthKey; }
    public void setMonthKey(String monthKey) { this.monthKey = monthKey; }
    public String getDeliveryStage() { return deliveryStage; }
    public void setDeliveryStage(String deliveryStage) { this.deliveryStage = deliveryStage; }
    public LocalDateTime getPlacedAt() { return placedAt; }
    public void setPlacedAt(LocalDateTime placedAt) { this.placedAt = placedAt; }
    public LocalDateTime getPaymentVerifiedAt() { return paymentVerifiedAt; }
    public void setPaymentVerifiedAt(LocalDateTime paymentVerifiedAt) { this.paymentVerifiedAt = paymentVerifiedAt; }
    public LocalDateTime getPackingDoneAt() { return packingDoneAt; }
    public void setPackingDoneAt(LocalDateTime packingDoneAt) { this.packingDoneAt = packingDoneAt; }
    public LocalDateTime getOutForDeliveryAt() { return outForDeliveryAt; }
    public void setOutForDeliveryAt(LocalDateTime outForDeliveryAt) { this.outForDeliveryAt = outForDeliveryAt; }
    public LocalDateTime getDeliveredAt() { return deliveredAt; }
    public void setDeliveredAt(LocalDateTime deliveredAt) { this.deliveredAt = deliveredAt; }
    public Long getAssignedDeliveryBoyId() { return assignedDeliveryBoyId; }
    public void setAssignedDeliveryBoyId(Long assignedDeliveryBoyId) { this.assignedDeliveryBoyId = assignedDeliveryBoyId; }
    public String getAssignedDeliveryBoyName() { return assignedDeliveryBoyName; }
    public void setAssignedDeliveryBoyName(String assignedDeliveryBoyName) { this.assignedDeliveryBoyName = assignedDeliveryBoyName; }
    public Double getRiderLat() { return riderLat; }
    public void setRiderLat(Double riderLat) { this.riderLat = riderLat; }
    public Double getRiderLng() { return riderLng; }
    public void setRiderLng(Double riderLng) { this.riderLng = riderLng; }
    public Double getRiderHeading() { return riderHeading; }
    public void setRiderHeading(Double riderHeading) { this.riderHeading = riderHeading; }
    public Double getRiderSpeed() { return riderSpeed; }
    public void setRiderSpeed(Double riderSpeed) { this.riderSpeed = riderSpeed; }
    public LocalDateTime getRiderLastUpdatedAt() { return riderLastUpdatedAt; }
    public void setRiderLastUpdatedAt(LocalDateTime riderLastUpdatedAt) { this.riderLastUpdatedAt = riderLastUpdatedAt; }
    public boolean isAlertRead() { return alertRead; }
    public void setAlertRead(boolean alertRead) { this.alertRead = alertRead; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getPaidAt() { return paidAt; }
    public void setPaidAt(LocalDateTime paidAt) { this.paidAt = paidAt; }
    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items != null ? items : new ArrayList<>(); }

    public void addItem(OrderItem item) {
        item.setOrder(this);
        this.items.add(item);
    }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final CustomerOrder o = new CustomerOrder();
        public Builder orderCode(String v) { o.orderCode = v; return this; }
        public Builder customerId(Long v) { o.customerId = v; return this; }
        public Builder customerName(String v) { o.customerName = v; return this; }
        public Builder customerPhone(String v) { o.customerPhone = v; return this; }
        public Builder deliveryAddress(String v) { o.deliveryAddress = v; return this; }
        public Builder latitude(Double v) { o.latitude = v; return this; }
        public Builder longitude(Double v) { o.longitude = v; return this; }
        public Builder locationNotes(String v) { o.locationNotes = v; return this; }
        public Builder deliveryPinLabel(String v) { o.deliveryPinLabel = v; return this; }
        public Builder tableNumber(String v) { o.tableNumber = v; return this; }
        public Builder orderType(String v) { o.orderType = v; return this; }
        public Builder status(String v) { o.status = v; return this; }
        public Builder kotStatus(String v) { o.kotStatus = v; return this; }
        public Builder estimatedPrepMinutes(Integer v) { o.estimatedPrepMinutes = v; return this; }
        public Builder promoCode(String v) { o.promoCode = v; return this; }
        public Builder subtotal(BigDecimal v) { o.subtotal = v; return this; }
        public Builder discountAmount(BigDecimal v) { o.discountAmount = v; return this; }
        public Builder packagingFee(BigDecimal v) { o.packagingFee = v; return this; }
        public Builder deliveryFee(BigDecimal v) { o.deliveryFee = v; return this; }
        public Builder gstAmount(BigDecimal v) { o.gstAmount = v; return this; }
        public Builder grandTotal(BigDecimal v) { o.grandTotal = v; return this; }
        public Builder paymentStatus(String v) { o.paymentStatus = v; return this; }
        public Builder paymentVerified(boolean v) { o.paymentVerified = v; return this; }
        public Builder verifiedBy(String v) { o.verifiedBy = v; return this; }
        public Builder verifiedAt(LocalDateTime v) { o.verifiedAt = v; return this; }
        public Builder isManualBill(boolean v) { o.isManualBill = v; return this; }
        public Builder paymentMode(String v) { o.paymentMode = v; return this; }
        public Builder razorpayPaymentId(String v) { o.razorpayPaymentId = v; return this; }
        public Builder monthKey(String v) { o.monthKey = v; return this; }
        public Builder deliveryStage(String v) { o.deliveryStage = v; return this; }
        public Builder placedAt(LocalDateTime v) { o.placedAt = v; return this; }
        public Builder paymentVerifiedAt(LocalDateTime v) { o.paymentVerifiedAt = v; return this; }
        public Builder packingDoneAt(LocalDateTime v) { o.packingDoneAt = v; return this; }
        public Builder outForDeliveryAt(LocalDateTime v) { o.outForDeliveryAt = v; return this; }
        public Builder deliveredAt(LocalDateTime v) { o.deliveredAt = v; return this; }
        public Builder assignedDeliveryBoyId(Long v) { o.assignedDeliveryBoyId = v; return this; }
        public Builder assignedDeliveryBoyName(String v) { o.assignedDeliveryBoyName = v; return this; }
        public Builder riderLat(Double v) { o.riderLat = v; return this; }
        public Builder riderLng(Double v) { o.riderLng = v; return this; }
        public Builder riderLastUpdatedAt(LocalDateTime v) { o.riderLastUpdatedAt = v; return this; }
        public Builder notes(String v) { o.notes = v; return this; }
        public Builder createdAt(LocalDateTime v) { o.createdAt = v; return this; }
        public Builder paidAt(LocalDateTime v) { o.paidAt = v; return this; }
        public CustomerOrder build() { return o; }
    }
}
