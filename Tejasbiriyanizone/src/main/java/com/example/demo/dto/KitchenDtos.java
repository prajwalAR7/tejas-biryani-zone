package com.example.demo.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

public class KitchenDtos {

    @Data
    public static class KotStatusRequest {
        @NotBlank(message = "kotStatus is required (NEW, PREPARING, READY, COMPLETED)")
        private String kotStatus;
    }

    @Data
    public static class PrepTimeRequest {
        @NotNull
        @Min(1)
        private Integer estimatedPrepMinutes;
    }

    @Data
    public static class HandiStatusRequest {
        @NotBlank(message = "handiStatus is required (FRESH_DUM_READY, HIGH_RUSH, SOLD_OUT)")
        private String handiStatus;
        private String handiBannerNote;
    }

    @Data
    public static class StoreHoursRequest {
        private String openTime;
        private String closeTime;
        private Boolean isOpen;
        private Boolean temporarilyPaused;
        private String pauseReason;
    }
}
