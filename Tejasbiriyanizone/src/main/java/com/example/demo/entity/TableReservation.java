package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "table_reservations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TableReservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reservationCode;

    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String customerPhone;

    @Column(nullable = false)
    private String reservationDate; // yyyy-MM-dd

    @Column(nullable = false)
    private String reservationTime; // HH:mm

    @Column(nullable = false)
    private Integer partySize;

    @Builder.Default
    private String seatingPreference = "ANY"; // INDOOR, FAMILY_SECTION, ANY

    @Column(nullable = false)
    @Builder.Default
    private String status = "CONFIRMED"; // PENDING, CONFIRMED, SEATED, COMPLETED, CANCELLED

    @Column(length = 500)
    private String specialRequest;

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
