package com.fleettrack.booking.controller;

import com.fleettrack.booking.dto.BookingRequest;
import com.fleettrack.booking.dto.StatusUpdateRequest;
import com.fleettrack.booking.model.Booking;
import com.fleettrack.booking.security.AuthUser;
import com.fleettrack.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // POST /api/bookings  (any logged-in user; userId comes from the JWT)
    @PostMapping
    public ResponseEntity<Booking> create(@AuthenticationPrincipal AuthUser user,
                                          @Valid @RequestBody BookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.create(user, request));
    }

    // GET /api/bookings/user/{userId}  (that user, or an admin)
    @GetMapping("/user/{userId}")
    public List<Booking> getByUser(@AuthenticationPrincipal AuthUser caller, @PathVariable Long userId) {
        return bookingService.getByUser(caller, userId);
    }

    // GET /api/bookings  (ADMIN only - enforced in SecurityConfig)
    @GetMapping
    public List<Booking> getAll() {
        return bookingService.getAll();
    }

    // PUT /api/bookings/{id}/status  (ADMIN only - enforced in SecurityConfig)
    @PutMapping("/{id}/status")
    public Booking updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return bookingService.updateStatus(id, request.status());
    }
}
