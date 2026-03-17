package com.parkease.controller;

import com.parkease.dto.request.CreateSlotRequest;
import com.parkease.dto.request.UpdateSlotRequest;
import com.parkease.dto.response.ApiResponse;
import com.parkease.service.ParkingSlotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/slots")
@RequiredArgsConstructor
public class ParkingSlotController {

    private final ParkingSlotService slotService;

    @GetMapping
    public ResponseEntity<ApiResponse> getAllSlots(@RequestParam(required = false) String status,
                                                   @RequestParam(required = false) String type,
                                                   @RequestParam(required = false) String zone,
                                                   @RequestParam(required = false) String search) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(slotService.getAllSlots(status, type, zone, search))
                .build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getSlotById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(slotService.getSlotById(id))
                .build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<ApiResponse> createSlot(@Valid @RequestBody CreateSlotRequest request) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Slot created successfully")
                .data(slotService.createSlot(request))
                .build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> updateSlot(@PathVariable Long id, @Valid @RequestBody UpdateSlotRequest request) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Slot updated successfully")
                .data(slotService.updateSlot(id, request))
                .build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteSlot(@PathVariable Long id) {
        slotService.deleteSlot(id);
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Slot deleted successfully")
                .build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse> updateSlotStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        slotService.updateStatus(id, request.get("status"));
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Slot status updated successfully")
                .build());
    }
}
