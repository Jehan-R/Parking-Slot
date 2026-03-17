package com.parkease.controller;

import com.parkease.dto.response.ApiResponse;
import com.parkease.dto.response.DashboardStatsResponse;
import com.parkease.model.Booking;
import com.parkease.model.ParkingSlot;
import com.parkease.repository.BookingRepository;
import com.parkease.repository.ParkingSlotRepository;
import com.parkease.repository.UserRepository;
import com.parkease.service.BookingService;
import com.parkease.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final ParkingSlotRepository slotRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final BookingService bookingService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse> getDashboardStats() {
        long totalSlots = slotRepository.count();
        long availableSlots = slotRepository.findAll().stream().filter(s -> s.getStatus() == ParkingSlot.SlotStatus.AVAILABLE).count();
        long bookedSlots = slotRepository.findAll().stream().filter(s -> s.getStatus() == ParkingSlot.SlotStatus.BOOKED).count();
        long maintenanceSlots = slotRepository.findAll().stream().filter(s -> s.getStatus() == ParkingSlot.SlotStatus.MAINTENANCE).count();
        
        long totalBookings = bookingRepository.count();
        long activeBookings = bookingRepository.countByStatus(Booking.BookingStatus.ACTIVE);
        long totalUsers = userRepository.count();
        
        DashboardStatsResponse stats = DashboardStatsResponse.builder()
                .totalSlots(totalSlots)
                .availableSlots(availableSlots)
                .bookedSlots(bookedSlots)
                .maintenanceSlots(maintenanceSlots)
                .todayRevenue(bookingRepository.getTodayRevenue())
                .monthlyRevenue(bookingRepository.getMonthlyRevenue())
                .totalBookings(totalBookings)
                .activeBookings(activeBookings)
                .totalUsers(totalUsers)
                .build();

        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(stats)
                .build());
    }
    
    @GetMapping("/dashboard/recent-bookings")
    public ResponseEntity<ApiResponse> getRecentBookings() {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(bookingRepository.findTop5ByOrderByCreatedAtDesc().stream()
                        .map(bookingService::mapToResponse)
                        .collect(Collectors.toList()))
                .build());
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(userService.getAllUsers())
                .build());
    }

    @PatchMapping("/users/{id}/toggle")
    public ResponseEntity<ApiResponse> toggleUserStatus(@PathVariable Long id) {
        userService.toggleUserStatus(id);
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("User status toggled successfully")
                .build());
    }
}
