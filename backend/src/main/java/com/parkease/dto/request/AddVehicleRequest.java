package com.parkease.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddVehicleRequest {
    @NotBlank(message = "Vehicle number is required")
    private String vehicleNumber;

    @NotBlank(message = "Vehicle type is required")
    private String vehicleType; // CAR, BIKE, TRUCK

    private String brand;
    private String model;
    private String color;
    private Boolean isDefault;
}
