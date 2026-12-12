package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "catering_bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CateringBooking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String bookingCode;

    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String customerPhone;

    @Column(nullable = false)
    private String eventDate;

    private String eventTime;

    @Column(nullable = false)
    private Integer guestCount;

    @Column(nullable = false)
    private String packageType; // PARTY_BUCKET, EXECUTIVE_COMBO, GRAND_FEAST

    @Column(length = 1000)
    private String selectedDishes;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal estimatedTotal;

    @Column(nullable = false)
    @Builder.Default
    private String status = "PENDING"; // PENDING, CONFIRMED, COMPLETED, CANCELLED

    @Column(length = 500)
    private String notes;

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
