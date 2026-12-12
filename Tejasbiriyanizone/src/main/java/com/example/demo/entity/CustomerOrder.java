package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "customer_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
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
    private String orderType; // DINE_IN, TAKEAWAY, DELIVERY

    @Column(nullable = false)
    @Builder.Default
    private String status = "PENDING"; // PENDING, PAID, CANCELLED, REFUNDED

    @Column(nullable = false)
    @Builder.Default
    private String kotStatus = "NONE"; // NONE, NEW, PREPARING, READY, COMPLETED

    @Builder.Default
    private Integer estimatedPrepMinutes = 20;

    private String promoCode;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal packagingFee = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal deliveryFee = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal gstAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal grandTotal;

    @Column(nullable = false)
    @Builder.Default
    private String paymentStatus = "PENDING"; // PENDING, PAID, VERIFIED, FAILED, REFUNDED

    @Column(nullable = false)
    @Builder.Default
    private boolean paymentVerified = false;

    private String verifiedBy;
    private LocalDateTime verifiedAt;

    @Column(nullable = false)
    @Builder.Default
    private boolean isManualBill = false;

    private String paymentMode; // RAZORPAY_UPI, CARD, CASH, DIRECT_UPI, UPI_COUNTER

    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;

    private String monthKey; // MMM-yyyy e.g. Dec-2026

    @Column(nullable = false)
    @Builder.Default
    private String deliveryStage = "ORDER_PLACED"; // ORDER_PLACED, PAYMENT_VERIFIED, PACKING_DONE, OUT_FOR_DELIVERY, DELIVERED, CANCELLED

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
    @Builder.Default
    private boolean alertRead = false;

    @Column(length = 500)
    private String notes;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime paidAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    public void addItem(OrderItem item) {
        item.setOrder(this);
        this.items.add(item);
    }
}
