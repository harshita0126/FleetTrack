package com.fleettrack.booking.model;

// Order matters: status can only move forward (or to CANCELLED).
public enum BookingStatus {
    BOOKED, IN_PROGRESS, READY_FOR_DELIVERY, COMPLETED, CANCELLED
}
