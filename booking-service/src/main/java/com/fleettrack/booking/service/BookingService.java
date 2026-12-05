package com.fleettrack.booking.service;

import com.fleettrack.booking.dto.BookingRequest;
import com.fleettrack.booking.dto.ServicePackageDto;
import com.fleettrack.booking.exception.BadRequestException;
import com.fleettrack.booking.exception.ResourceNotFoundException;
import com.fleettrack.booking.model.Booking;
import com.fleettrack.booking.model.BookingStatus;
import com.fleettrack.booking.model.Role;
import com.fleettrack.booking.repository.BookingRepository;
import com.fleettrack.booking.security.AuthUser;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final CatalogClient catalogClient;

    public BookingService(BookingRepository bookingRepository, CatalogClient catalogClient) {
        this.bookingRepository = bookingRepository;
        this.catalogClient = catalogClient;
    }

    // Not @Transactional on purpose: we do not want a DB transaction open while calling another service.
    public Booking create(AuthUser user, BookingRequest request) {
        // 1. Verify the package exists in catalog-service and take the price from there (never from the client)
        ServicePackageDto servicePackage = catalogClient.getService(request.serviceId());
        if (!servicePackage.active()) {
            throw new BadRequestException("This service package is currently not available");
        }

        // 2. Save the booking
        Booking booking = new Booking();
        booking.setUserId(user.id());
        booking.setServiceId(servicePackage.id());
        booking.setServiceTitle(servicePackage.title());
        booking.setVehicleNumber(request.vehicleNumber().replaceAll("[\\s-]", "").toUpperCase());
        booking.setVehicleModel(request.vehicleModel().trim());
        booking.setBookingDate(request.bookingDate());
        booking.setTimeSlot(request.timeSlot().trim());
        booking.setTotalAmount(servicePackage.price());
        booking.setStatus(BookingStatus.BOOKED);
        return bookingRepository.save(booking);
    }

    @Transactional(readOnly = true)
    public List<Booking> getByUser(AuthUser caller, Long userId) {
        // A customer can only see their own bookings; an admin can see anyone's.
        if (caller.role() != Role.ADMIN && !caller.id().equals(userId)) {
            throw new AccessDeniedException("Cannot view another user's bookings");
        }
        return bookingRepository.findByUserIdOrderByIdDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<Booking> getAll() {
        return bookingRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @Transactional
    public Booking updateStatus(Long id, BookingStatus newStatus) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id " + id));

        BookingStatus current = booking.getStatus();
        if (current == BookingStatus.COMPLETED || current == BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking is already " + current + " and cannot be changed");
        }
        // Forward only (or CANCELLED). Skipping a step, e.g. IN_PROGRESS -> COMPLETED, is allowed.
        if (newStatus != BookingStatus.CANCELLED && newStatus.ordinal() <= current.ordinal()) {
            throw new BadRequestException("Cannot move booking from " + current + " to " + newStatus);
        }

        booking.setStatus(newStatus);
        return bookingRepository.save(booking);
    }
}
