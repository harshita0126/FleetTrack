package com.fleettrack.booking.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

// userId is intentionally NOT here: it is taken from the logged-in user's JWT.
public record BookingRequest(
        @NotNull(message = "Service id is required")
        Long serviceId,

        @NotBlank(message = "Vehicle number is required")
        @Pattern(regexp = "^[A-Za-z0-9 -]{6,13}$", message = "Enter a valid vehicle number, e.g. MP04AB1234")
        String vehicleNumber,

        @NotBlank(message = "Vehicle model is required")
        @Size(max = 100, message = "Vehicle model must be at most 100 characters")
        String vehicleModel,

        @NotNull(message = "Booking date is required (yyyy-MM-dd)")
        @FutureOrPresent(message = "Booking date cannot be in the past")
        LocalDate bookingDate,

        @NotBlank(message = "Time slot is required")
        @Size(max = 30, message = "Time slot must be at most 30 characters")
        String timeSlot
) {
}
