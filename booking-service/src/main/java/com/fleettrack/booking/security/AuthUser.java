package com.fleettrack.booking.security;

import com.fleettrack.booking.model.Role;

// The logged-in user, rebuilt from the JWT on every request.
public record AuthUser(Long id, String email, Role role) {
}
