package com.parkease.controller;

import com.parkease.dto.request.UpdateProfileRequest;
import com.parkease.dto.response.ApiResponse;
import com.parkease.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(userService.getProfile(userDetails.getUsername()))
                .build());
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse> updateProfile(@AuthenticationPrincipal UserDetails userDetails,
                                                     @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Profile updated successfully")
                .data(userService.updateProfile(userDetails.getUsername(), request))
                .build());
    }

    @PutMapping("/password")
    public ResponseEntity<ApiResponse> changePassword(@AuthenticationPrincipal UserDetails userDetails,
                                                      @RequestBody Map<String, String> request) {
        userService.changePassword(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Password changed successfully")
                .build());
    }
}
