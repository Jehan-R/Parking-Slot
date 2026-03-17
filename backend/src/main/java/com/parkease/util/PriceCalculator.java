package com.parkease.util;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;

public class PriceCalculator {

    private static final BigDecimal GST_RATE = new BigDecimal("0.18");

    public static BigDecimal calculateDurationHours(LocalDateTime start, LocalDateTime end) {
        long minutes = Duration.between(start, end).toMinutes();
        return BigDecimal.valueOf(minutes).divide(BigDecimal.valueOf(60), 2, RoundingMode.CEILING);
    }

    public static BigDecimal calculateBaseAmount(BigDecimal pricePerHour, BigDecimal durationHours) {
        return pricePerHour.multiply(durationHours).setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal calculateTaxAmount(BigDecimal baseAmount) {
        return baseAmount.multiply(GST_RATE).setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal calculateTotalAmount(BigDecimal baseAmount, BigDecimal taxAmount) {
        return baseAmount.add(taxAmount).setScale(2, RoundingMode.HALF_UP);
    }
}
