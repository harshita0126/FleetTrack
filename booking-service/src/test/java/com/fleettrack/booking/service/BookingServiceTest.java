package com.fleettrack.booking.service;

import com.fleettrack.booking.dto.BookingRequest;
import com.fleettrack.booking.dto.ServicePackageDto;
import com.fleettrack.booking.exception.BadRequestException;
import com.fleettrack.booking.exception.ResourceNotFoundException;
import com.fleettrack.booking.exception.ServiceUnavailableException;
import com.fleettrack.booking.model.Booking;
import com.fleettrack.booking.model.BookingStatus;
import com.fleettrack.booking.model.Role;
import com.fleettrack.booking.repository.BookingRepository;
import com.fleettrack.booking.security.AuthUser;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private CatalogClient catalogClient;

    @InjectMocks
    private BookingService bookingService;

    private final AuthUser customer = new AuthUser(5L, "riya@example.com", Role.USER);
    private final AuthUser admin = new AuthUser(1L, "admin@fleettrack.com", Role.ADMIN);

    private BookingRequest request(Long serviceId) {
        return new BookingRequest(serviceId, "mp04 ab-1234", "Honda City",
                LocalDate.now().plusDays(3), "10:00-12:00");
    }

    private ServicePackageDto activePackage() {
        return new ServicePackageDto(1L, "Full Car Servicing", "CAR", "Complete service",
                3.0, new BigDecimal("4999.00"), true);
    }

    private Booking bookingWithStatus(BookingStatus status) {
        Booking b = new Booking();
        b.setId(10L);
        b.setUserId(5L);
        b.setStatus(status);
        return b;
    }

    // ---------- 2. Successful booking when catalog-service returns a valid package ----------

    @Test
    @DisplayName("create: books successfully when the catalog returns a valid package")
    void create_success() {
        when(catalogClient.getService(1L)).thenReturn(activePackage());
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(10L);
            return b;
        });

        Booking result = bookingService.create(customer, request(1L));

        assertThat(result.getId()).isEqualTo(10L);
        assertThat(result.getUserId()).isEqualTo(5L);                        // taken from the logged-in user
        assertThat(result.getServiceId()).isEqualTo(1L);
        assertThat(result.getServiceTitle()).isEqualTo("Full Car Servicing");
        assertThat(result.getTotalAmount()).isEqualByComparingTo("4999.00"); // price comes from the catalog
        assertThat(result.getVehicleNumber()).isEqualTo("MP04AB1234");       // cleaned + upper-cased
        assertThat(result.getStatus()).isEqualTo(BookingStatus.BOOKED);
        verify(catalogClient).getService(1L);
    }

    // ---------- 3. Booking failure when serviceId does not exist ----------

    @Test
    @DisplayName("create: fails and saves nothing when the serviceId does not exist")
    void create_serviceNotFound() {
        when(catalogClient.getService(999L))
                .thenThrow(new ResourceNotFoundException("Service package not found with id 999"));

        assertThatThrownBy(() -> bookingService.create(customer, request(999L)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("999");

        verify(bookingRepository, never()).save(any(Booking.class));
    }

    @Test
    @DisplayName("create: rejects an inactive package")
    void create_inactivePackage() {
        ServicePackageDto inactive = new ServicePackageDto(1L, "Old Package", "CAR", "x",
                2.0, new BigDecimal("999.00"), false);
        when(catalogClient.getService(1L)).thenReturn(inactive);

        assertThatThrownBy(() -> bookingService.create(customer, request(1L)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("not available");

        verify(bookingRepository, never()).save(any(Booking.class));
    }

    @Test
    @DisplayName("create: propagates 'catalog down' and saves nothing")
    void create_catalogDown() {
        when(catalogClient.getService(1L))
                .thenThrow(new ServiceUnavailableException("Catalog service is not reachable right now."));

        assertThatThrownBy(() -> bookingService.create(customer, request(1L)))
                .isInstanceOf(ServiceUnavailableException.class);

        verify(bookingRepository, never()).save(any(Booking.class));
    }

    // ---------- 4. Updating booking status ----------

    @ParameterizedTest(name = "{0} -> {1} is allowed")
    @CsvSource({
            "BOOKED, IN_PROGRESS",
            "IN_PROGRESS, READY_FOR_DELIVERY",
            "READY_FOR_DELIVERY, COMPLETED",
            "IN_PROGRESS, COMPLETED",
            "BOOKED, CANCELLED"
    })
    @DisplayName("updateStatus: valid transitions")
    void updateStatus_validTransitions(BookingStatus from, BookingStatus to) {
        Booking booking = bookingWithStatus(from);
        when(bookingRepository.findById(10L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        Booking result = bookingService.updateStatus(10L, to);

        assertThat(result.getStatus()).isEqualTo(to);
    }

    @ParameterizedTest(name = "{0} -> {1} is rejected")
    @CsvSource({
            "COMPLETED, IN_PROGRESS",
            "COMPLETED, CANCELLED",
            "CANCELLED, BOOKED",
            "IN_PROGRESS, BOOKED",
            "IN_PROGRESS, IN_PROGRESS"
    })
    @DisplayName("updateStatus: invalid transitions")
    void updateStatus_invalidTransitions(BookingStatus from, BookingStatus to) {
        Booking booking = bookingWithStatus(from);
        when(bookingRepository.findById(10L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.updateStatus(10L, to))
                .isInstanceOf(BadRequestException.class);

        assertThat(booking.getStatus()).isEqualTo(from);
        verify(bookingRepository, never()).save(any(Booking.class));
    }

    @Test
    @DisplayName("updateStatus: throws when the booking does not exist")
    void updateStatus_notFound() {
        when(bookingRepository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> bookingService.updateStatus(404L, BookingStatus.IN_PROGRESS))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("404");
    }

    // ---------- who can see which bookings ----------

    @Test
    @DisplayName("getByUser: a customer can see their own bookings")
    void getByUser_ownBookings() {
        when(bookingRepository.findByUserIdOrderByIdDesc(5L))
                .thenReturn(List.of(bookingWithStatus(BookingStatus.BOOKED)));

        assertThat(bookingService.getByUser(customer, 5L)).hasSize(1);
    }

    @Test
    @DisplayName("getByUser: a customer cannot see another user's bookings")
    void getByUser_otherUser_denied() {
        assertThatThrownBy(() -> bookingService.getByUser(customer, 6L))
                .isInstanceOf(AccessDeniedException.class);

        verifyNoInteractions(bookingRepository);
    }

    @Test
    @DisplayName("getByUser: an admin can see any user's bookings")
    void getByUser_admin_allowed() {
        when(bookingRepository.findByUserIdOrderByIdDesc(6L)).thenReturn(List.of());

        assertThat(bookingService.getByUser(admin, 6L)).isEmpty();
    }
}
