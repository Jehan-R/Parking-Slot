package com.parkease.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class UpdateSlotRequest {
    @NotBlank(message = "Slot number is required")
    private String slotNumber;

    private String floor;
    
    private String zone;

    @NotBlank(message = "Slot type is required")
    private String slotType;

    @NotNull(message = "Price per hour is required")
    @Positive(message = "Price per hour must be positive")
    private BigDecimal pricePerHour;

    private String description;
    
    private String status;
}
