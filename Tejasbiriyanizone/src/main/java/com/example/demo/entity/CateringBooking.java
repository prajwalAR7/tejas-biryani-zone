package com.example.demo.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "catering_bookings")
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
    private String packageType;

    @Column(length = 1000)
    private String selectedDishes;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal estimatedTotal;

    @Column(nullable = false)
    private String status = "PENDING";

    @Column(length = 500)
    private String notes;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    public CateringBooking() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBookingCode() { return bookingCode; }
    public void setBookingCode(String bookingCode) { this.bookingCode = bookingCode; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
    public String getEventDate() { return eventDate; }
    public void setEventDate(String eventDate) { this.eventDate = eventDate; }
    public String getEventTime() { return eventTime; }
    public void setEventTime(String eventTime) { this.eventTime = eventTime; }
    public Integer getGuestCount() { return guestCount; }
    public void setGuestCount(Integer guestCount) { this.guestCount = guestCount; }
    public String getPackageType() { return packageType; }
    public void setPackageType(String packageType) { this.packageType = packageType; }
    public String getSelectedDishes() { return selectedDishes; }
    public void setSelectedDishes(String selectedDishes) { this.selectedDishes = selectedDishes; }
    public BigDecimal getEstimatedTotal() { return estimatedTotal; }
    public void setEstimatedTotal(BigDecimal estimatedTotal) { this.estimatedTotal = estimatedTotal; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final CateringBooking b = new CateringBooking();
        public Builder id(Long v) { b.id = v; return this; }
        public Builder bookingCode(String v) { b.bookingCode = v; return this; }
        public Builder customerName(String v) { b.customerName = v; return this; }
        public Builder customerPhone(String v) { b.customerPhone = v; return this; }
        public Builder eventDate(String v) { b.eventDate = v; return this; }
        public Builder eventTime(String v) { b.eventTime = v; return this; }
        public Builder guestCount(Integer v) { b.guestCount = v; return this; }
        public Builder packageType(String v) { b.packageType = v; return this; }
        public Builder selectedDishes(String v) { b.selectedDishes = v; return this; }
        public Builder estimatedTotal(BigDecimal v) { b.estimatedTotal = v; return this; }
        public Builder status(String v) { b.status = v; return this; }
        public Builder notes(String v) { b.notes = v; return this; }
        public Builder createdAt(LocalDateTime v) { b.createdAt = v; return this; }
        public CateringBooking build() { return b; }
    }
}
