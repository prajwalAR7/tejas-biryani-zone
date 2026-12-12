package com.example.demo.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

public class MenuDtos {

    @Data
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
    }

    @Data
    public static class VariantDto {
        @NotBlank(message = "Variant name is required")
        private String variantName;

        @NotNull(message = "Variant price is required")
        @DecimalMin(value = "0.00")
        private BigDecimal price;

        private String serves;
        private boolean available = true;
    }

    @Data
    public static class AvailabilityToggleRequest {
        private Boolean available;
    }
}
