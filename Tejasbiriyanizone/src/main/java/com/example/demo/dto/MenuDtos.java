package com.example.demo.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public class MenuDtos {

    public static class MenuItemRequest {
        @NotBlank(message = "Item name is required")
        private String name;

        @NotBlank(message = "Category is required")
        private String category;

        private String description;

        @NotNull(message = "Base price is required")
        @DecimalMin(value = "0.00", message = "Price must be >= 0")
        private BigDecimal basePrice;

        private boolean isVeg;
        private boolean available = true;
        private String spiceLevel = "MEDIUM";
        private boolean isTestItem = false;
        private boolean zeroGst = false;
        private String imageUrl;
        private List<VariantDto> variants;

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
        public List<VariantDto> getVariants() { return variants; }
        public void setVariants(List<VariantDto> variants) { this.variants = variants; }
    }

    public static class VariantDto {
        @NotBlank(message = "Variant name is required")
        private String variantName;

        @NotNull(message = "Variant price is required")
        @DecimalMin(value = "0.00")
        private BigDecimal price;

        private String serves;
        private boolean available = true;

        public String getVariantName() { return variantName; }
        public void setVariantName(String variantName) { this.variantName = variantName; }
        public BigDecimal getPrice() { return price; }
        public void setPrice(BigDecimal price) { this.price = price; }
        public String getServes() { return serves; }
        public void setServes(String serves) { this.serves = serves; }
        public boolean isAvailable() { return available; }
        public void setAvailable(boolean available) { this.available = available; }
    }

    public static class AvailabilityToggleRequest {
        private Boolean available;
        public Boolean getAvailable() { return available; }
        public void setAvailable(Boolean available) { this.available = available; }
    }
}
