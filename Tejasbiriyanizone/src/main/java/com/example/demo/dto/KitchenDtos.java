package com.example.demo.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class KitchenDtos {

    public static class KotStatusRequest {
        @NotBlank(message = "kotStatus is required (NEW, PREPARING, READY, COMPLETED)")
        private String kotStatus;
        public String getKotStatus() { return kotStatus; }
        public void setKotStatus(String kotStatus) { this.kotStatus = kotStatus; }
    }

    public static class PrepTimeRequest {
        @NotNull
        @Min(1)
        private Integer estimatedPrepMinutes;
        public Integer getEstimatedPrepMinutes() { return estimatedPrepMinutes; }
        public void setEstimatedPrepMinutes(Integer estimatedPrepMinutes) { this.estimatedPrepMinutes = estimatedPrepMinutes; }
    }

    public static class HandiStatusRequest {
        @NotBlank(message = "handiStatus is required (FRESH_DUM_READY, HIGH_RUSH, SOLD_OUT)")
        private String handiStatus;
        private String handiBannerNote;
        public String getHandiStatus() { return handiStatus; }
        public void setHandiStatus(String handiStatus) { this.handiStatus = handiStatus; }
        public String getHandiBannerNote() { return handiBannerNote; }
        public void setHandiBannerNote(String handiBannerNote) { this.handiBannerNote = handiBannerNote; }
    }

    public static class StoreHoursRequest {
        private String openTime;
        private String closeTime;
        private Boolean isOpen;
        private Boolean temporarilyPaused;
        private String pauseReason;

        public String getOpenTime() { return openTime; }
        public void setOpenTime(String openTime) { this.openTime = openTime; }
        public String getCloseTime() { return closeTime; }
        public void setCloseTime(String closeTime) { this.closeTime = closeTime; }
        public Boolean getIsOpen() { return isOpen; }
        public void setIsOpen(Boolean isOpen) { this.isOpen = isOpen; }
        public Boolean getTemporarilyPaused() { return temporarilyPaused; }
        public void setTemporarilyPaused(Boolean temporarilyPaused) { this.temporarilyPaused = temporarilyPaused; }
        public String getPauseReason() { return pauseReason; }
        public void setPauseReason(String pauseReason) { this.pauseReason = pauseReason; }
    }
}
