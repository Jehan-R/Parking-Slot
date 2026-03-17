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
public class DashboardStatsResponse {
    private long totalSlots;
    private long availableSlots;
    private long bookedSlots;
    private long maintenanceSlots;
    private BigDecimal todayRevenue;
    private BigDecimal monthlyRevenue;
    private long totalBookings;
    private long activeBookings;
    private long totalUsers;
}
