package com.example.demo.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "charges_config")
public class ChargesConfig {

    @Id
    private Long id;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal gstRatePercent = new BigDecimal("5.00");

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal packagingFee = new BigDecimal("20.00");

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal deliveryFee = new BigDecimal("30.00");

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal freeDeliveryThreshold = new BigDecimal("500.00");

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal minDeliveryOrder = new BigDecimal("150.00");

    private Integer deliveryRadiusKm = 5;

    public ChargesConfig() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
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

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final ChargesConfig c = new ChargesConfig();
        public Builder id(Long id) { c.id = id; return this; }
        public Builder gstRatePercent(BigDecimal v) { c.gstRatePercent = v; return this; }
        public Builder packagingFee(BigDecimal v) { c.packagingFee = v; return this; }
        public Builder deliveryFee(BigDecimal v) { c.deliveryFee = v; return this; }
        public Builder freeDeliveryThreshold(BigDecimal v) { c.freeDeliveryThreshold = v; return this; }
        public Builder minDeliveryOrder(BigDecimal v) { c.minDeliveryOrder = v; return this; }
        public Builder deliveryRadiusKm(Integer v) { c.deliveryRadiusKm = v; return this; }
        public ChargesConfig build() { return c; }
    }
}
