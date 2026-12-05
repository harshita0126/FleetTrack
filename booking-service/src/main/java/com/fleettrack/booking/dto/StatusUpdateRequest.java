package com.fleettrack.booking.dto;

import com.fleettrack.booking.model.BookingStatus;
import jakarta.validation.constraints.NotNull;

public record StatusUpdateRequest(
        @NotNull(message = "Status is required")
        BookingStatus status
) {
}
