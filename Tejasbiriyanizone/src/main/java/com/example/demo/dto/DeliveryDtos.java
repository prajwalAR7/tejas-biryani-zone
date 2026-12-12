package com.example.demo.dto;

import jakarta.validation.constraints.NotNull;

public class DeliveryDtos {

    public static class RiderLocationRequest {
        @NotNull(message = "latitude is required")
        private Double latitude;

        @NotNull(message = "longitude is required")
        private Double longitude;

        private Double heading;
        private Double speed;

        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public Double getHeading() { return heading; }
        public void setHeading(Double heading) { this.heading = heading; }
        public Double getSpeed() { return speed; }
        public void setSpeed(Double speed) { this.speed = speed; }
    }
}
