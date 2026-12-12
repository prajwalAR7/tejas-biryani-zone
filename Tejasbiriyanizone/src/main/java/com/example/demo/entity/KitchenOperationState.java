package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "kitchen_operation_state")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KitchenOperationState {

    @Id
    private Long id;

    @Column(nullable = false)
    @Builder.Default
    private String handiStatus = "FRESH_DUM_READY"; // FRESH_DUM_READY, HIGH_RUSH, SOLD_OUT

    @Column(length = 500)
    @Builder.Default
    private String handiBannerNote = "Fresh Donne & Hyderabadi Dum Biryani Handi just opened at Vignana Nagar!";

    @Column(nullable = false)
    @Builder.Default
    private String openTime = "11:30";

    @Column(nullable = false)
    @Builder.Default
    private String closeTime = "23:00";

    @Column(nullable = false)
    @Builder.Default
    private boolean isOpen = true;

    @Column(nullable = false)
    @Builder.Default
    private boolean temporarilyPaused = false;

    private String pauseReason;

    private LocalDateTime updatedAt;
}
