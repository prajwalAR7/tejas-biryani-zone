package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "charges_config")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChargesConfig {

    @Id
    private Long id;

    @Column(nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal gstRatePercent = new BigDecimal("5.00");

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal packagingFee = new BigDecimal("20.00");

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal deliveryFee = new BigDecimal("30.00");

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal freeDeliveryThreshold = new BigDecimal("500.00");

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal minDeliveryOrder = new BigDecimal("150.00");

    @Builder.Default
    private Integer deliveryRadiusKm = 5;
}
