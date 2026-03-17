package com.parkease.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SlotResponse {
    private Long id;
    private String slotNumber;
    private String floor;
    private String zone;
    private String slotType;
    private String status;
    private BigDecimal pricePerHour;
    private String description;
}
