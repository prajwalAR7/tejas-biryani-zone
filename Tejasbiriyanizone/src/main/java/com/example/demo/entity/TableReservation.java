package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "table_reservations")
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
    private String reservationDate;

    @Column(nullable = false)
    private String reservationTime;

    @Column(nullable = false)
    private Integer partySize;

    private String seatingPreference = "ANY";

    @Column(nullable = false)
    private String status = "CONFIRMED";

    @Column(length = 500)
    private String specialRequest;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    public TableReservation() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getReservationCode() { return reservationCode; }
    public void setReservationCode(String reservationCode) { this.reservationCode = reservationCode; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
    public String getReservationDate() { return reservationDate; }
    public void setReservationDate(String reservationDate) { this.reservationDate = reservationDate; }
    public String getReservationTime() { return reservationTime; }
    public void setReservationTime(String reservationTime) { this.reservationTime = reservationTime; }
    public Integer getPartySize() { return partySize; }
    public void setPartySize(Integer partySize) { this.partySize = partySize; }
    public String getSeatingPreference() { return seatingPreference; }
    public void setSeatingPreference(String seatingPreference) { this.seatingPreference = seatingPreference; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getSpecialRequest() { return specialRequest; }
    public void setSpecialRequest(String specialRequest) { this.specialRequest = specialRequest; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final TableReservation t = new TableReservation();
        public Builder id(Long v) { t.id = v; return this; }
        public Builder reservationCode(String v) { t.reservationCode = v; return this; }
        public Builder customerName(String v) { t.customerName = v; return this; }
        public Builder customerPhone(String v) { t.customerPhone = v; return this; }
        public Builder reservationDate(String v) { t.reservationDate = v; return this; }
        public Builder reservationTime(String v) { t.reservationTime = v; return this; }
        public Builder partySize(Integer v) { t.partySize = v; return this; }
        public Builder seatingPreference(String v) { t.seatingPreference = v; return this; }
        public Builder status(String v) { t.status = v; return this; }
        public Builder specialRequest(String v) { t.specialRequest = v; return this; }
        public Builder createdAt(LocalDateTime v) { t.createdAt = v; return this; }
        public TableReservation build() { return t; }
    }
}
