package com.parkease.service;

import com.parkease.dto.request.PaymentVerifyRequest;
import com.parkease.dto.response.PaymentResponse;
import com.parkease.exception.BadRequestException;
import com.parkease.exception.PaymentException;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.model.Booking;
import com.parkease.model.Notification.NotificationType;
import com.parkease.model.Payment;
import com.parkease.model.User;
import com.parkease.repository.BookingRepository;
import com.parkease.repository.PaymentRepository;
import com.parkease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public Map<String, Object> initiatePayment(Long bookingId, String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this booking");
        }

        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new BadRequestException("Payment can only be initiated for PENDING bookings");
        }

        String mockOrderId = "ORDER-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Payment payment = paymentRepository.findByBookingId(booking.getId()).orElse(null);
        if (payment == null) {
            payment = Payment.builder()
                    .booking(booking)
                    .gatewayOrderId(mockOrderId)
                    .amount(booking.getTotalAmount())
                    .currency("INR")
                    .status(Payment.PaymentStatus.CREATED)
                    .build();
        } else {
            payment.setGatewayOrderId(mockOrderId);
            payment.setStatus(Payment.PaymentStatus.CREATED);
        }
        paymentRepository.save(payment);

        Map<String, Object> response = new HashMap<>();
        response.put("gatewayOrderId", mockOrderId);
        response.put("amount", booking.getTotalAmount());
        response.put("currency", "INR");
        response.put("bookingRef", booking.getBookingRef());

        return response;
    }

    @Transactional
    public PaymentResponse verifyPayment(PaymentVerifyRequest request) {
        try {
            // Mocked verification: always succeed if orderId exists
            Payment payment = paymentRepository.findByGatewayOrderId(request.getGatewayOrderId())
                    .orElseThrow(() -> new ResourceNotFoundException("Payment record not found"));

            payment.setStatus(Payment.PaymentStatus.SUCCESS);
            payment.setGatewayPaymentId(request.getGatewayPaymentId() != null ? request.getGatewayPaymentId() : "PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            payment.setGatewaySignature(request.getGatewaySignature() != null ? request.getGatewaySignature() : "SIG-MOCK");
            payment.setPaidAt(LocalDateTime.now());
            payment.setPaymentMethod("Mock Payment");
            paymentRepository.save(payment);

            Booking booking = payment.getBooking();
            booking.setStatus(Booking.BookingStatus.CONFIRMED);
            bookingRepository.save(booking);

            notificationService.createNotification(
                    booking.getUser(),
                    "Payment Successful",
                    "Payment of ₹" + payment.getAmount() + " was successful for booking " + booking.getBookingRef(),
                    NotificationType.PAYMENT
            );

            return PaymentResponse.builder()
                    .id(payment.getId())
                    .gatewayOrderId(payment.getGatewayOrderId())
                    .gatewayPaymentId(payment.getGatewayPaymentId())
                    .amount(payment.getAmount())
                    .currency(payment.getCurrency())
                    .status(payment.getStatus().name())
                    .paidAt(payment.getPaidAt())
                    .build();

        } catch (Exception e) {
            log.error("Payment verification error: ", e);
            throw new PaymentException("Payment verification failed: " + e.getMessage());
        }
    }

    public List<PaymentResponse> getMyPayments(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return paymentRepository.findByBookingUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(payment -> PaymentResponse.builder()
                        .id(payment.getId())
                        .gatewayOrderId(payment.getGatewayOrderId())
                        .gatewayPaymentId(payment.getGatewayPaymentId())
                        .amount(payment.getAmount())
                        .currency(payment.getCurrency())
                        .status(payment.getStatus().name())
                        .paymentMethod(payment.getPaymentMethod())
                        .paidAt(payment.getPaidAt())
                        .build())
                .collect(Collectors.toList());
    }
}
