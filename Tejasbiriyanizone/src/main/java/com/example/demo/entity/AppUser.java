package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "app_users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @JsonIgnore
    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String fullName;

    private String phone;

    private String email;

    @Column(nullable = false)
    private String role; // ADMIN, OWNER, CUSTOMER, DELIVERY

    private String vehicleInfo;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_saved_addresses", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "address", length = 500)
    @Builder.Default
    private List<String> savedAddresses = new ArrayList<>();

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
