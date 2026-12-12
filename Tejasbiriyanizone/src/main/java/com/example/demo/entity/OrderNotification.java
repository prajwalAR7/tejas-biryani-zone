package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "order_notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long orderId;

    @Column(nullable = false)
    private String orderCode;

    @Column(nullable = false)
    private String recipientRole; // OWNER, ADMIN

    @Column(nullable = false)
    private String recipientPhone;

    @Column(nullable = false, length = 2000)
    private String messageBody;

    @Column(nullable = false)
    @Builder.Default
    private String dispatchStatus = "DISPATCHED"; // DISPATCHED, DELIVERED

    @Column(nullable = false)
    private LocalDateTime sentAt;
}
