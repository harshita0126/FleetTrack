package com.fleettrack.booking.security;

import com.fleettrack.booking.model.Role;
import com.fleettrack.booking.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Plain unit test: uses the real JwtService, no mocks and no Spring. */
class JwtServiceTest {

    private static final String SECRET = "unit-test-secret-key-at-least-32-characters-long";

    private User user() {
        User u = new User();
        u.setId(7L);
        u.setEmail("riya@example.com");
        u.setRole(Role.ADMIN);
        return u;
    }

    @Test
    @DisplayName("a generated token can be parsed back with the right claims")
    void generateAndParse() {
        JwtService jwtService = new JwtService(SECRET, 60_000);

        String token = jwtService.generateToken(user());
        Claims claims = jwtService.parse(token);

        assertThat(claims.getSubject()).isEqualTo("riya@example.com");
        assertThat(((Number) claims.get("userId")).longValue()).isEqualTo(7L);
        assertThat(claims.get("role", String.class)).isEqualTo("ADMIN");
    }

    @Test
    @DisplayName("an expired token is rejected")
    void expiredToken() {
        JwtService jwtService = new JwtService(SECRET, -1_000); // already expired when created

        String token = jwtService.generateToken(user());

        assertThatThrownBy(() -> jwtService.parse(token)).isInstanceOf(ExpiredJwtException.class);
    }

    @Test
    @DisplayName("a token whose payload was tampered with is rejected")
    void tamperedToken() {
        JwtService jwtService = new JwtService(SECRET, 60_000);
        String[] parts = jwtService.generateToken(user()).split("\\.");

        String forgedPayload = Base64.getUrlEncoder().withoutPadding().encodeToString(
                "{\"sub\":\"hacker@example.com\",\"userId\":1,\"role\":\"ADMIN\"}".getBytes(StandardCharsets.UTF_8));
        String forgedToken = parts[0] + "." + forgedPayload + "." + parts[2];

        assertThatThrownBy(() -> jwtService.parse(forgedToken)).isInstanceOf(JwtException.class);
    }

    @Test
    @DisplayName("a token signed with a different secret is rejected")
    void wrongSecret() {
        JwtService issuer = new JwtService("another-secret-key-also-at-least-32-chars-long!", 60_000);
        JwtService verifier = new JwtService(SECRET, 60_000);

        String token = issuer.generateToken(user());

        assertThatThrownBy(() -> verifier.parse(token)).isInstanceOf(JwtException.class);
    }
}
