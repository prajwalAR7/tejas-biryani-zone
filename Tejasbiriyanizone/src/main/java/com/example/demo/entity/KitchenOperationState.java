package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "kitchen_operation_state")
public class KitchenOperationState {

    @Id
    private Long id;

    @Column(nullable = false)
    private String handiStatus = "FRESH_DUM_READY";

    @Column(length = 500)
    private String handiBannerNote = "Fresh Donne & Hyderabadi Dum Biryani Handi just opened at Vignana Nagar!";

    @Column(nullable = false)
    private String openTime = "11:30";

    @Column(nullable = false)
    private String closeTime = "23:00";

    @Column(nullable = false)
    private boolean isOpen = true;

    @Column(nullable = false)
    private boolean temporarilyPaused = false;

    private String pauseReason;
    private LocalDateTime updatedAt;

    public KitchenOperationState() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getHandiStatus() { return handiStatus; }
    public void setHandiStatus(String handiStatus) { this.handiStatus = handiStatus; }
    public String getHandiBannerNote() { return handiBannerNote; }
    public void setHandiBannerNote(String handiBannerNote) { this.handiBannerNote = handiBannerNote; }
    public String getOpenTime() { return openTime; }
    public void setOpenTime(String openTime) { this.openTime = openTime; }
    public String getCloseTime() { return closeTime; }
    public void setCloseTime(String closeTime) { this.closeTime = closeTime; }
    public boolean isOpen() { return isOpen; }
    public void setOpen(boolean open) { isOpen = open; }
    public boolean isTemporarilyPaused() { return temporarilyPaused; }
    public void setTemporarilyPaused(boolean temporarilyPaused) { this.temporarilyPaused = temporarilyPaused; }
    public String getPauseReason() { return pauseReason; }
    public void setPauseReason(String pauseReason) { this.pauseReason = pauseReason; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final KitchenOperationState k = new KitchenOperationState();
        public Builder id(Long id) { k.id = id; return this; }
        public Builder handiStatus(String v) { k.handiStatus = v; return this; }
        public Builder handiBannerNote(String v) { k.handiBannerNote = v; return this; }
        public Builder openTime(String v) { k.openTime = v; return this; }
        public Builder closeTime(String v) { k.closeTime = v; return this; }
        public Builder isOpen(boolean v) { k.isOpen = v; return this; }
        public Builder temporarilyPaused(boolean v) { k.temporarilyPaused = v; return this; }
        public Builder pauseReason(String v) { k.pauseReason = v; return this; }
        public Builder updatedAt(LocalDateTime v) { k.updatedAt = v; return this; }
        public KitchenOperationState build() { return k; }
    }
}
