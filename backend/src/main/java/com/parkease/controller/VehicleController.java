package com.parkease.controller;

import com.parkease.dto.request.AddVehicleRequest;
import com.parkease.dto.response.ApiResponse;
import com.parkease.service.VehicleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {

    private final VehicleService vehicleService;

    @GetMapping
    public ResponseEntity<ApiResponse> getMyVehicles(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(vehicleService.getMyVehicles(userDetails.getUsername()))
                .build());
    }

    @PostMapping
    public ResponseEntity<ApiResponse> addVehicle(@AuthenticationPrincipal UserDetails userDetails,
                                                  @Valid @RequestBody AddVehicleRequest request) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Vehicle added successfully")
                .data(vehicleService.addVehicle(userDetails.getUsername(), request))
                .build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> updateVehicle(@PathVariable Long id,
                                                     @AuthenticationPrincipal UserDetails userDetails,
                                                     @Valid @RequestBody AddVehicleRequest request) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Vehicle updated successfully")
                .data(vehicleService.updateVehicle(id, userDetails.getUsername(), request))
                .build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteVehicle(@PathVariable Long id,
                                                     @AuthenticationPrincipal UserDetails userDetails) {
        vehicleService.deleteVehicle(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Vehicle deleted successfully")
                .build());
    }

    @PatchMapping("/{id}/default")
    public ResponseEntity<ApiResponse> setDefaultVehicle(@PathVariable Long id,
                                                         @AuthenticationPrincipal UserDetails userDetails) {
        vehicleService.setDefaultVehicle(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Default vehicle updated")
                .build());
    }
}
