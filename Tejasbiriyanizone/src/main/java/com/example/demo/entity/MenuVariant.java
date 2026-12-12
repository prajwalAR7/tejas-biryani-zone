package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "menu_variants")
public class MenuVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "menu_item_id", nullable = false)
    @JsonIgnore
    private MenuItem menuItem;

    @Column(nullable = false)
    private String variantName;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    private String serves;

    @Column(nullable = false)
    private boolean available = true;

    public MenuVariant() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public MenuItem getMenuItem() { return menuItem; }
    public void setMenuItem(MenuItem menuItem) { this.menuItem = menuItem; }
    public String getVariantName() { return variantName; }
    public void setVariantName(String variantName) { this.variantName = variantName; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getServes() { return serves; }
    public void setServes(String serves) { this.serves = serves; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final MenuVariant v = new MenuVariant();
        public Builder id(Long id) { v.id = id; return this; }
        public Builder menuItem(MenuItem menuItem) { v.menuItem = menuItem; return this; }
        public Builder variantName(String variantName) { v.variantName = variantName; return this; }
        public Builder price(BigDecimal price) { v.price = price; return this; }
        public Builder serves(String serves) { v.serves = serves; return this; }
        public Builder available(boolean available) { v.available = available; return this; }
        public MenuVariant build() { return v; }
    }
}
