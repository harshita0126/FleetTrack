package com.fleettrack.booking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.math.BigDecimal;

// Shape of the response from catalog-service GET /api/services/{id}
@JsonIgnoreProperties(ignoreUnknown = true)
public record ServicePackageDto(
        Long id,
        String title,
        String vehicleType,
        String description,
        Double estimatedHours,
        BigDecimal price,
        boolean active
) {
}
