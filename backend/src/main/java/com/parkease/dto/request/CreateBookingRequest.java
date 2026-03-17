package com.parkease.dto.request;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
public class CreateBookingRequest {
    @NotNull(message = "Slot ID is required")
    private Long slotId;

    private Long vehicleId;

    @NotNull(message = "Start time is required")
    @FutureOrPresent(message = "Start time must be in the future or present")
    private OffsetDateTime startTime;

    @NotNull(message = "End time is required")
    @FutureOrPresent(message = "End time must be in the future or present")
    private OffsetDateTime endTime;

    private String notes;
}
