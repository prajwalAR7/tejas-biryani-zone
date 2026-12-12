package com.example.demo.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "monthly_ledger_entries")
public class MonthlyLedgerEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long orderId;

    @Column(nullable = false)
    private String orderCode;

    @Column(nullable = false)
    private String monthKey;

    @Column(nullable = false)
    private Integer yearNum;

    @Column(nullable = false)
    private LocalDateTime transactionDate;

    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String customerPhone;

    @Column(nullable = false)
    private String orderType;

    @Column(length = 500)
    private String deliveryAddress;

    private String coordinates;

    @Column(length = 1500)
    private String itemizedDetails;

    @Column(nullable = false)
    private String paymentMode;

    @Column(nullable = false)
    private String paymentVerificationStatus = "VERIFIED";

    @Column(nullable = false)
    private String deliveryStage = "ORDER_PLACED";

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal packagingAndDelivery = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal gstAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal grossTotal;

    @Column(nullable = false)
    private String ledgerStatus = "ACTIVE";

    @Column(nullable = false)
    private boolean isTestTransaction = false;

    private String paymentRef;

    public MonthlyLedgerEntry() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public String getOrderCode() { return orderCode; }
    public void setOrderCode(String orderCode) { this.orderCode = orderCode; }
    public String getMonthKey() { return monthKey; }
    public void setMonthKey(String monthKey) { this.monthKey = monthKey; }
    public Integer getYearNum() { return yearNum; }
    public void setYearNum(Integer yearNum) { this.yearNum = yearNum; }
    public LocalDateTime getTransactionDate() { return transactionDate; }
    public void setTransactionDate(LocalDateTime transactionDate) { this.transactionDate = transactionDate; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
    public String getOrderType() { return orderType; }
    public void setOrderType(String orderType) { this.orderType = orderType; }
    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
    public String getCoordinates() { return coordinates; }
    public void setCoordinates(String coordinates) { this.coordinates = coordinates; }
    public String getItemizedDetails() { return itemizedDetails; }
    public void setItemizedDetails(String itemizedDetails) { this.itemizedDetails = itemizedDetails; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public String getPaymentVerificationStatus() { return paymentVerificationStatus; }
    public void setPaymentVerificationStatus(String paymentVerificationStatus) { this.paymentVerificationStatus = paymentVerificationStatus; }
    public String getDeliveryStage() { return deliveryStage; }
    public void setDeliveryStage(String deliveryStage) { this.deliveryStage = deliveryStage; }
    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }
    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }
    public BigDecimal getPackagingAndDelivery() { return packagingAndDelivery; }
    public void setPackagingAndDelivery(BigDecimal packagingAndDelivery) { this.packagingAndDelivery = packagingAndDelivery; }
    public BigDecimal getGstAmount() { return gstAmount; }
    public void setGstAmount(BigDecimal gstAmount) { this.gstAmount = gstAmount; }
    public BigDecimal getGrossTotal() { return grossTotal; }
    public void setGrossTotal(BigDecimal grossTotal) { this.grossTotal = grossTotal; }
    public String getLedgerStatus() { return ledgerStatus; }
    public void setLedgerStatus(String ledgerStatus) { this.ledgerStatus = ledgerStatus; }
    public boolean isTestTransaction() { return isTestTransaction; }
    public void setTestTransaction(boolean testTransaction) { isTestTransaction = testTransaction; }
    public String getPaymentRef() { return paymentRef; }
    public void setPaymentRef(String paymentRef) { this.paymentRef = paymentRef; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final MonthlyLedgerEntry e = new MonthlyLedgerEntry();
        public Builder orderId(Long v) { e.orderId = v; return this; }
        public Builder orderCode(String v) { e.orderCode = v; return this; }
        public Builder monthKey(String v) { e.monthKey = v; return this; }
        public Builder yearNum(Integer v) { e.yearNum = v; return this; }
        public Builder transactionDate(LocalDateTime v) { e.transactionDate = v; return this; }
        public Builder customerName(String v) { e.customerName = v; return this; }
        public Builder customerPhone(String v) { e.customerPhone = v; return this; }
        public Builder orderType(String v) { e.orderType = v; return this; }
        public Builder paymentMode(String v) { e.paymentMode = v; return this; }
        public Builder subtotal(BigDecimal v) { e.subtotal = v; return this; }
        public Builder grossTotal(BigDecimal v) { e.grossTotal = v; return this; }
        public MonthlyLedgerEntry build() { return e; }
    }
}
