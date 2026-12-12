package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "app_users")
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
    private String role;

    private String vehicleInfo;

    @Column(nullable = false)
    private boolean active = true;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_saved_addresses", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "address", length = 500)
    private List<String> savedAddresses = new ArrayList<>();

    @Column(nullable = false)
    private LocalDateTime createdAt;

    public AppUser() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getVehicleInfo() { return vehicleInfo; }
    public void setVehicleInfo(String vehicleInfo) { this.vehicleInfo = vehicleInfo; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public List<String> getSavedAddresses() { return savedAddresses; }
    public void setSavedAddresses(List<String> savedAddresses) { this.savedAddresses = savedAddresses != null ? new ArrayList<>(savedAddresses) : new ArrayList<>(); }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final AppUser u = new AppUser();
        public Builder id(Long v) { u.id = v; return this; }
        public Builder username(String v) { u.username = v; return this; }
        public Builder passwordHash(String v) { u.passwordHash = v; return this; }
        public Builder fullName(String v) { u.fullName = v; return this; }
        public Builder phone(String v) { u.phone = v; return this; }
        public Builder email(String v) { u.email = v; return this; }
        public Builder role(String v) { u.role = v; return this; }
        public Builder vehicleInfo(String v) { u.vehicleInfo = v; return this; }
        public Builder active(boolean v) { u.active = v; return this; }
        public Builder savedAddresses(List<String> v) { u.setSavedAddresses(v); return this; }
        public Builder createdAt(LocalDateTime v) { u.createdAt = v; return this; }
        public AppUser build() { return u; }
    }
}
