package com.fleettrack.booking.service;

import com.fleettrack.booking.dto.AuthResponse;
import com.fleettrack.booking.dto.LoginRequest;
import com.fleettrack.booking.dto.RegisterRequest;
import com.fleettrack.booking.exception.ConflictException;
import com.fleettrack.booking.exception.InvalidCredentialsException;
import com.fleettrack.booking.model.Role;
import com.fleettrack.booking.model.User;
import com.fleettrack.booking.repository.UserRepository;
import com.fleettrack.booking.security.JwtService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    private User storedUser() {
        User u = new User();
        u.setId(7L);
        u.setName("Riya");
        u.setEmail("riya@example.com");
        u.setPassword("hashed-password");
        u.setRole(Role.USER);
        return u;
    }

    // ---------- registration ----------

    @Test
    @DisplayName("register: creates a USER with a hashed password and returns a token")
    void register_success() {
        RegisterRequest request = new RegisterRequest("  Riya ", "  Riya@Example.com ", "secret123", "9876543210");
        when(userRepository.existsByEmail("riya@example.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(7L);
            return u;
        });
        when(jwtService.generateToken(any(User.class))).thenReturn("jwt-token");

        AuthResponse response = authService.register(request);

        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.userId()).isEqualTo(7L);
        assertThat(response.name()).isEqualTo("Riya");
        assertThat(response.role()).isEqualTo("USER");

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertThat(saved.getEmail()).isEqualTo("riya@example.com");
        assertThat(saved.getPassword()).isEqualTo("hashed-password").isNotEqualTo("secret123");
        assertThat(saved.getRole()).isEqualTo(Role.USER);
    }

    @Test
    @DisplayName("register: rejects an email that is already registered")
    void register_duplicateEmail() {
        RegisterRequest request = new RegisterRequest("Riya", "riya@example.com", "secret123", "9876543210");
        when(userRepository.existsByEmail("riya@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(ConflictException.class);

        verify(userRepository, never()).save(any(User.class));
    }

    // ---------- 4. Valid / invalid user login ----------

    @Test
    @DisplayName("login: valid credentials return a token, userId, name and role")
    void login_valid() {
        User user = storedUser();
        when(userRepository.findByEmail("riya@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("secret123", "hashed-password")).thenReturn(true);
        when(jwtService.generateToken(user)).thenReturn("jwt-token");

        AuthResponse response = authService.login(new LoginRequest("Riya@Example.com", "secret123"));

        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.userId()).isEqualTo(7L);
        assertThat(response.name()).isEqualTo("Riya");
        assertThat(response.role()).isEqualTo("USER");
    }

    @Test
    @DisplayName("login: wrong password is rejected and no token is issued")
    void login_wrongPassword() {
        when(userRepository.findByEmail("riya@example.com")).thenReturn(Optional.of(storedUser()));
        when(passwordEncoder.matches("wrong-pass", "hashed-password")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("riya@example.com", "wrong-pass")))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Invalid email or password");

        verifyNoInteractions(jwtService);
    }

    @Test
    @DisplayName("login: unknown email gets the same error as a wrong password")
    void login_unknownEmail() {
        when(userRepository.findByEmail("nobody@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(new LoginRequest("nobody@example.com", "secret123")))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Invalid email or password");

        verifyNoInteractions(passwordEncoder, jwtService);
    }
}
