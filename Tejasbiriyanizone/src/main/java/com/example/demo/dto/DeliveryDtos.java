package com.example.demo.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

public class DeliveryDtos {

    @Data
    public static class RiderLocationRequest {
        @NotNull(message = "latitude is required")
        private Double latitude;

        @NotNull(message = "longitude is required")
        private Double longitude;

        private Double heading;
        private Double speed;
    }
}
