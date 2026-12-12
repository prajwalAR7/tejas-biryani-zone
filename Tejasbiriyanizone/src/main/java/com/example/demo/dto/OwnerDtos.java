package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public class OwnerDtos {

    @Data
    public static class VerifyPinRequest {
        @NotBlank(message = "PIN is required")
        private String pin;
    }
}
