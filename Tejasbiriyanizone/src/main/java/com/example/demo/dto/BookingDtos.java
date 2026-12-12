package com.example.demo.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

public class BookingDtos {

    @Data
    public static class CateringEstimateRequest {
        @NotNull
        @Min(10)
        private Integer guestCount;

        private String packageType = "PARTY_BUCKET"; // PARTY_BUCKET, EXECUTIVE_COMBO, GRAND_FEAST
        private List<String> selectedDishes;
    }

    @Data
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
    }

    @Data
    public static class StatusUpdateRequest {
        @NotBlank
        private String status;
    }

    @Data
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
    }
}
