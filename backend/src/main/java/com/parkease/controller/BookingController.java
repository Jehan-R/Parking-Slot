package com.parkease.controller;

import com.parkease.dto.request.CreateBookingRequest;
import com.parkease.dto.response.ApiResponse;
import com.parkease.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<ApiResponse> createBooking(@AuthenticationPrincipal UserDetails userDetails,
                                                     @Valid @RequestBody CreateBookingRequest request) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Booking created successfully")
                .data(bookingService.createBooking(userDetails.getUsername(), request))
                .build());
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse> getMyBookings(@AuthenticationPrincipal UserDetails userDetails,
                                                     @RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "10") int size,
                                                     @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(bookingService.getMyBookings(userDetails.getUsername(), PageRequest.of(page, size), status))
                .build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getBookingById(@PathVariable Long id,
                                                      @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(bookingService.getBookingById(id, userDetails.getUsername()))
                .build());
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse> cancelBooking(@PathVariable Long id,
                                                     @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Booking cancelled successfully")
                .data(bookingService.cancelBooking(id, userDetails.getUsername()))
                .build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<ApiResponse> getAllBookings(@RequestParam(defaultValue = "0") int page,
                                                      @RequestParam(defaultValue = "10") int size,
                                                      @RequestParam(required = false) String status,
                                                      @RequestParam(required = false) String search) {
        // We will order by createdAt desc by default
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(bookingService.getAllBookings(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")), status, search))
                .build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/checkin")
    public ResponseEntity<ApiResponse> markCheckIn(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Check-in marked successfully")
                .data(bookingService.markCheckIn(id))
                .build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/checkout")
    public ResponseEntity<ApiResponse> markCheckOut(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Check-out marked successfully")
                .data(bookingService.markCheckOut(id))
                .build());
    }
}
