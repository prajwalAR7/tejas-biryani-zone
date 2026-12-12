package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "monthly_ledger_entries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MonthlyLedgerEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long orderId;

    @Column(nullable = false)
    private String orderCode;

    @Column(nullable = false)
    private String monthKey; // MMM-yyyy e.g. Dec-2026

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
    @Builder.Default
    private String paymentVerificationStatus = "VERIFIED";

    @Column(nullable = false)
    @Builder.Default
    private String deliveryStage = "ORDER_PLACED";

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal packagingAndDelivery = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal gstAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal grossTotal;

    @Column(nullable = false)
    @Builder.Default
    private String ledgerStatus = "ACTIVE"; // ACTIVE, REFUNDED

    @Column(nullable = false)
    @Builder.Default
    private boolean isTestTransaction = false;

    private String paymentRef;
}
