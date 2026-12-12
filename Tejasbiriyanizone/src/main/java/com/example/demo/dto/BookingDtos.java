package com.example.demo.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class BookingDtos {

    public static class CateringEstimateRequest {
        @NotNull
        @Min(10)
        private Integer guestCount;

        private String packageType = "PARTY_BUCKET";
        private List<String> selectedDishes;

        public Integer getGuestCount() { return guestCount; }
        public void setGuestCount(Integer guestCount) { this.guestCount = guestCount; }
        public String getPackageType() { return packageType; }
        public void setPackageType(String packageType) { this.packageType = packageType; }
        public List<String> getSelectedDishes() { return selectedDishes; }
        public void setSelectedDishes(List<String> selectedDishes) { this.selectedDishes = selectedDishes; }
    }

    public static class CateringBookingRequest {
        @NotBlank
        private String customerName;
        @NotBlank
        private String customerPhone;
        @NotBlank
        private String eventDate;
        private String eventTime;
        @NotNull
        @Min(10)
        private Integer guestCount;
        private String packageType = "PARTY_BUCKET";
        private List<String> selectedDishes;
        private String notes;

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
        public List<String> getSelectedDishes() { return selectedDishes; }
        public void setSelectedDishes(List<String> selectedDishes) { this.selectedDishes = selectedDishes; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class StatusUpdateRequest {
        @NotBlank
        private String status;
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class TableReservationRequest {
        @NotBlank
        private String customerName;
        @NotBlank
        private String customerPhone;
        @NotBlank
        private String reservationDate;
        @NotBlank
        private String reservationTime;
        @NotNull
        @Min(1)
        private Integer partySize;
        private String seatingPreference = "ANY";
        private String specialRequest;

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
        public String getSpecialRequest() { return specialRequest; }
        public void setSpecialRequest(String specialRequest) { this.specialRequest = specialRequest; }
    }
}
