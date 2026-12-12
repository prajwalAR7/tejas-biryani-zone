package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonIgnore
    private CustomerOrder order;

    @Column(nullable = false)
    private Long menuItemId;

    @Column(nullable = false)
    private String itemName;

    private String variantName;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal lineTotal;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal gstAmount = BigDecimal.ZERO;

    private String spicePreference = "MEDIUM";

    @Column(nullable = false)
    private boolean isTestItem = false;

    public OrderItem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public CustomerOrder getOrder() { return order; }
    public void setOrder(CustomerOrder order) { this.order = order; }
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

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final OrderItem i = new OrderItem();
        public Builder id(Long id) { i.id = id; return this; }
        public Builder order(CustomerOrder order) { i.order = order; return this; }
        public Builder menuItemId(Long menuItemId) { i.menuItemId = menuItemId; return this; }
        public Builder itemName(String itemName) { i.itemName = itemName; return this; }
        public Builder variantName(String variantName) { i.variantName = variantName; return this; }
        public Builder quantity(Integer quantity) { i.quantity = quantity; return this; }
        public Builder unitPrice(BigDecimal unitPrice) { i.unitPrice = unitPrice; return this; }
        public Builder lineTotal(BigDecimal lineTotal) { i.lineTotal = lineTotal; return this; }
        public Builder gstAmount(BigDecimal gstAmount) { i.gstAmount = gstAmount; return this; }
        public Builder spicePreference(String spicePreference) { i.spicePreference = spicePreference; return this; }
        public Builder isTestItem(boolean isTestItem) { i.isTestItem = isTestItem; return this; }
        public OrderItem build() { return i; }
    }
}
