package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;

public class OwnerDtos {

    public static class VerifyPinRequest {
        @NotBlank(message = "PIN is required")
        private String pin;

        public String getPin() { return pin; }
        public void setPin(String pin) { this.pin = pin; }
    }
}
