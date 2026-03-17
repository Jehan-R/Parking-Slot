package com.parkease.service;

import com.parkease.dto.request.CreateBookingRequest;
import com.parkease.dto.response.BookingResponse;
import com.parkease.dto.response.PaymentResponse;
import com.parkease.dto.response.UserResponse;
import com.parkease.exception.BadRequestException;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.model.Booking;
import com.parkease.model.ParkingSlot;
import com.parkease.model.Payment;
import com.parkease.model.User;
import com.parkease.model.Vehicle;
import com.parkease.repository.BookingRepository;
import com.parkease.repository.ParkingSlotRepository;
import com.parkease.repository.PaymentRepository;
import com.parkease.repository.UserRepository;
import com.parkease.repository.VehicleRepository;
import com.parkease.util.BookingRefGenerator;
import com.parkease.util.PriceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ParkingSlotRepository slotRepository;
    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final PaymentRepository paymentRepository;
    private final BookingRefGenerator bookingRefGenerator;
    private final ParkingSlotService slotService;
    private final VehicleService vehicleService;
    private final NotificationService notificationService;

    public BookingResponse mapToResponse(Booking booking) {
        BookingResponse.BookingResponseBuilder builder = BookingResponse.builder()
                .id(booking.getId())
                .bookingRef(booking.getBookingRef())
                .user(UserResponse.builder().id(booking.getUser().getId()).name(booking.getUser().getName()).email(booking.getUser().getEmail()).phone(booking.getUser().getPhone()).build())
                .slot(slotService.mapToResponse(booking.getSlot()))
                .startTime(booking.getStartTime())
                .endTime(booking.getEndTime())
                .durationHours(booking.getDurationHours())
                .baseAmount(booking.getBaseAmount())
                .taxAmount(booking.getTaxAmount())
                .totalAmount(booking.getTotalAmount())
                .status(booking.getStatus().name())
                .checkInTime(booking.getCheckInTime())
                .checkOutTime(booking.getCheckOutTime())
                .notes(booking.getNotes())
                .createdAt(booking.getCreatedAt());

        if (booking.getVehicle() != null) {
            builder.vehicle(vehicleService.mapToResponse(booking.getVehicle()));
        }
        
        // Find payment if exists
        paymentRepository.findByBookingId(booking.getId()).ifPresent(payment -> {
            builder.payment(PaymentResponse.builder()
                    .id(payment.getId())
                    .amount(payment.getAmount())
                    .currency(payment.getCurrency())
                    .status(payment.getStatus().name())
                    .gatewayOrderId(payment.getGatewayOrderId())
                    .gatewayPaymentId(payment.getGatewayPaymentId())
                    .paidAt(payment.getPaidAt())
                    .paymentMethod(payment.getPaymentMethod())
                    .build());
        });

        return builder.build();
    }

    @Transactional
    public BookingResponse createBooking(String email, CreateBookingRequest request) {
        User user = userRepository.findByEmail(email).orElseThrow();
        ParkingSlot slot = slotRepository.findById(request.getSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (slot.getStatus() != ParkingSlot.SlotStatus.AVAILABLE) {
            throw new BadRequestException("Slot is not currently available for new bookings");
        }

        if (request.getStartTime().isBefore(OffsetDateTime.now().minusMinutes(1))) {
            throw new BadRequestException("Start time cannot be in the past");
        }

        if (request.getEndTime().isBefore(request.getStartTime().plusMinutes(59))) {
            throw new BadRequestException("Minimum booking duration is 1 hour");
        }
        
        LocalDateTime startLocal = request.getStartTime().toLocalDateTime();
        LocalDateTime endLocal = request.getEndTime().toLocalDateTime();

        // Check for overlaps
        boolean hasOverlap = bookingRepository.existsOverlappingBooking(slot.getId(), startLocal, endLocal);
        if (hasOverlap) {
            throw new BadRequestException("This slot is already booked during the requested time range");
        }

        Vehicle vehicle = null;
        if (request.getVehicleId() != null) {
            vehicle = vehicleRepository.findById(request.getVehicleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found"));
            if (!vehicle.getUser().getId().equals(user.getId())) {
                throw new BadRequestException("Vehicle does not belong to you");
            }
        }

        BigDecimal durationHours = PriceCalculator.calculateDurationHours(startLocal, endLocal);
        BigDecimal baseAmount = PriceCalculator.calculateBaseAmount(slot.getPricePerHour(), durationHours);
        BigDecimal taxAmount = PriceCalculator.calculateTaxAmount(baseAmount);
        BigDecimal totalAmount = PriceCalculator.calculateTotalAmount(baseAmount, taxAmount);

        Booking booking = Booking.builder()
                .bookingRef(bookingRefGenerator.generateBookingRef())
                .user(user)
                .slot(slot)
                .vehicle(vehicle)
                .startTime(startLocal)
                .endTime(endLocal)
                .durationHours(durationHours)
                .baseAmount(baseAmount)
                .taxAmount(taxAmount)
                .totalAmount(totalAmount)
                .status(Booking.BookingStatus.PENDING)
                .notes(request.getNotes())
                .build();

        booking = bookingRepository.save(booking);

        slot.setStatus(ParkingSlot.SlotStatus.BOOKED);
        slotRepository.save(slot);

        return mapToResponse(booking);
    }

    public Page<BookingResponse> getMyBookings(String email, Pageable pageable, String status) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Page<Booking> bookings;
        
        if (status != null && !status.isEmpty() && !status.equalsIgnoreCase("ALL")) {
            bookings = bookingRepository.findByUserAndStatusOrderByCreatedAtDesc(user, Booking.BookingStatus.valueOf(status.toUpperCase()), pageable);
        } else {
            bookings = bookingRepository.findByUserOrderByCreatedAtDesc(user, pageable);
        }
        
        return bookings.map(this::mapToResponse);
    }

    public BookingResponse getBookingById(Long id, String email) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
                
        User user = userRepository.findByEmail(email).orElseThrow();
        if (user.getRole() != User.Role.ADMIN && !booking.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this booking");
        }
        
        return mapToResponse(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (user.getRole() != User.Role.ADMIN && !booking.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to cancel this booking");
        }

        if (booking.getStatus() != Booking.BookingStatus.PENDING && booking.getStatus() != Booking.BookingStatus.CONFIRMED) {
            throw new BadRequestException("Only PENDING or CONFIRMED bookings can be cancelled");
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        // Make slot available again
        ParkingSlot slot = booking.getSlot();
        slot.setStatus(ParkingSlot.SlotStatus.AVAILABLE);
        slotRepository.save(slot);

        // Auto refund if it was SUCCESS -> refund logic can be delegated
        paymentRepository.findByBookingId(booking.getId()).ifPresent(payment -> {
            if (payment.getStatus() == Payment.PaymentStatus.SUCCESS) {
                // Typically you'd call a Payment Gateway refund API here. For now, mark as REFUNDED
                payment.setStatus(Payment.PaymentStatus.REFUNDED);
                paymentRepository.save(payment);
                notificationService.createNotification(user, "Refund Initiated", "Refund initiated for cancelled booking " + booking.getBookingRef(), com.parkease.model.Notification.NotificationType.PAYMENT);
            }
        });
        
        notificationService.createNotification(user, "Booking Cancelled", "Booking " + booking.getBookingRef() + " cancelled successfully", com.parkease.model.Notification.NotificationType.BOOKING);

        return mapToResponse(booking);
    }

    public Page<BookingResponse> getAllBookings(Pageable pageable, String status, String search) {
        Specification<Booking> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            if (status != null && !status.isEmpty() && !status.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(root.get("status"), Booking.BookingStatus.valueOf(status.toUpperCase())));
            }
            if (search != null && !search.isEmpty()) {
                Predicate byRef = cb.like(cb.lower(root.get("bookingRef")), "%" + search.toLowerCase() + "%");
                Predicate byEmail = cb.like(cb.lower(root.get("user").get("email")), "%" + search.toLowerCase() + "%");
                predicates.add(cb.or(byRef, byEmail));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return bookingRepository.findAll(spec, pageable).map(this::mapToResponse);
    }

    @Transactional
    public BookingResponse markCheckIn(Long id) {
        Booking booking = bookingRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        
        if (booking.getStatus() != Booking.BookingStatus.CONFIRMED) {
            throw new BadRequestException("Only CONFIRMED bookings can be checked-in");
        }
        
        booking.setStatus(Booking.BookingStatus.ACTIVE);
        booking.setCheckInTime(LocalDateTime.now());
        bookingRepository.save(booking);
        
        return mapToResponse(booking);
    }

    @Transactional
    public BookingResponse markCheckOut(Long id) {
        Booking booking = bookingRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        
        if (booking.getStatus() != Booking.BookingStatus.ACTIVE) {
            throw new BadRequestException("Only ACTIVE bookings can be checked-out");
        }
        
        booking.setStatus(Booking.BookingStatus.COMPLETED);
        LocalDateTime now = LocalDateTime.now();
        booking.setCheckOutTime(now);
        
        // Recalculate duration and adjust final amount if user overstayed
        if (now.isAfter(booking.getEndTime())) {
            BigDecimal actualDuration = PriceCalculator.calculateDurationHours(booking.getStartTime(), now);
            BigDecimal newBase = PriceCalculator.calculateBaseAmount(booking.getSlot().getPricePerHour(), actualDuration);
            BigDecimal newTax = PriceCalculator.calculateTaxAmount(newBase);
            BigDecimal newTotal = PriceCalculator.calculateTotalAmount(newBase, newTax);
            
            booking.setDurationHours(actualDuration);
            booking.setBaseAmount(newBase);
            booking.setTaxAmount(newTax);
            booking.setTotalAmount(newTotal);
        }
        
        bookingRepository.save(booking);
        
        // Make slot available
        ParkingSlot slot = booking.getSlot();
        slot.setStatus(ParkingSlot.SlotStatus.AVAILABLE);
        slotRepository.save(slot);
        
        return mapToResponse(booking);
    }
}
