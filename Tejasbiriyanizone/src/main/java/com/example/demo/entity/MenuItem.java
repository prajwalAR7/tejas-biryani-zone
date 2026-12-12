package com.example.demo.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "menu_items")
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category;

    @Column(length = 500)
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal basePrice;

    @Column(nullable = false)
    private boolean isVeg;

    @Column(nullable = false)
    private boolean available = true;

    private String spiceLevel = "MEDIUM";

    @Column(nullable = false)
    private boolean isTestItem = false;

    @Column(nullable = false)
    private boolean zeroGst = false;

    private String imageUrl;

    @OneToMany(mappedBy = "menuItem", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<MenuVariant> variants = new ArrayList<>();

    public MenuItem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getBasePrice() { return basePrice; }
    public void setBasePrice(BigDecimal basePrice) { this.basePrice = basePrice; }
    public boolean isVeg() { return isVeg; }
    public void setVeg(boolean veg) { isVeg = veg; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
    public String getSpiceLevel() { return spiceLevel; }
    public void setSpiceLevel(String spiceLevel) { this.spiceLevel = spiceLevel; }
    public boolean isTestItem() { return isTestItem; }
    public void setTestItem(boolean testItem) { isTestItem = testItem; }
    public boolean isZeroGst() { return zeroGst; }
    public void setZeroGst(boolean zeroGst) { this.zeroGst = zeroGst; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public List<MenuVariant> getVariants() { return variants; }
    public void setVariants(List<MenuVariant> variants) { this.variants = variants != null ? variants : new ArrayList<>(); }

    public void addVariant(MenuVariant variant) {
        variant.setMenuItem(this);
        this.variants.add(variant);
    }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final MenuItem m = new MenuItem();
        public Builder id(Long id) { m.id = id; return this; }
        public Builder name(String name) { m.name = name; return this; }
        public Builder category(String category) { m.category = category; return this; }
        public Builder description(String description) { m.description = description; return this; }
        public Builder basePrice(BigDecimal basePrice) { m.basePrice = basePrice; return this; }
        public Builder isVeg(boolean isVeg) { m.isVeg = isVeg; return this; }
        public Builder available(boolean available) { m.available = available; return this; }
        public Builder spiceLevel(String spiceLevel) { m.spiceLevel = spiceLevel; return this; }
        public Builder isTestItem(boolean isTestItem) { m.isTestItem = isTestItem; return this; }
        public Builder zeroGst(boolean zeroGst) { m.zeroGst = zeroGst; return this; }
        public Builder imageUrl(String imageUrl) { m.imageUrl = imageUrl; return this; }
        public Builder variants(List<MenuVariant> variants) { m.setVariants(variants); return this; }
        public MenuItem build() { return m; }
    }
}
