package com.parkease.controller;

import com.parkease.dto.request.PaymentVerifyRequest;
import com.parkease.dto.response.ApiResponse;
import com.parkease.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/initiate")
    public ResponseEntity<ApiResponse> initiatePayment(@RequestParam Long bookingId,
                                                       @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(paymentService.initiatePayment(bookingId, userDetails.getUsername()))
                .build());
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse> verifyPayment(@Valid @RequestBody PaymentVerifyRequest request) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Payment verified successfully")
                .data(paymentService.verifyPayment(request))
                .build());
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse> getMyPayments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(paymentService.getMyPayments(userDetails.getUsername()))
                .build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/refund/{bookingId}")
    public ResponseEntity<ApiResponse> initiateRefund(@PathVariable Long bookingId) {
        // Implementation for refunding a specific booking via admin
        // Placeholder for real Payment Gateway refund API calling. Currently mocked via BookingService logic.
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Refund initiated")
                .build());
    }
}
