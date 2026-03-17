package com.parkease.service;

import com.parkease.dto.request.AddVehicleRequest;
import com.parkease.dto.response.VehicleResponse;
import com.parkease.exception.BadRequestException;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.model.User;
import com.parkease.model.Vehicle;
import com.parkease.repository.UserRepository;
import com.parkease.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final UserRepository userRepository;

    public VehicleResponse mapToResponse(Vehicle vehicle) {
        return VehicleResponse.builder()
                .id(vehicle.getId())
                .vehicleNumber(vehicle.getVehicleNumber())
                .vehicleType(vehicle.getVehicleType() != null ? vehicle.getVehicleType().name() : null)
                .brand(vehicle.getBrand())
                .model(vehicle.getModel())
                .color(vehicle.getColor())
                .isDefault(vehicle.getIsDefault())
                .build();
    }

    public List<VehicleResponse> getMyVehicles(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return vehicleRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public VehicleResponse addVehicle(String email, AddVehicleRequest request) {
        User user = userRepository.findByEmail(email).orElseThrow();

        // Check if user already has a default vehicle, if not, make this one default
        List<Vehicle> existingVehicles = vehicleRepository.findByUserOrderByCreatedAtDesc(user);
        boolean isFirst = existingVehicles.isEmpty();
        boolean shouldBeDefault = isFirst || (request.getIsDefault() != null && request.getIsDefault());

        if (shouldBeDefault && !isFirst) {
            // Unset other defaults
            existingVehicles.forEach(v -> {
                if (v.getIsDefault()) {
                    v.setIsDefault(false);
                    vehicleRepository.save(v);
                }
            });
        }

        Vehicle vehicle = Vehicle.builder()
                .user(user)
                .vehicleNumber(request.getVehicleNumber())
                .vehicleType(Vehicle.VehicleType.valueOf(request.getVehicleType().toUpperCase()))
                .brand(request.getBrand())
                .model(request.getModel())
                .color(request.getColor())
                .isDefault(shouldBeDefault)
                .build();

        return mapToResponse(vehicleRepository.save(vehicle));
    }

    public VehicleResponse updateVehicle(Long id, String email, AddVehicleRequest request) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found"));

        if (!vehicle.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to modify this vehicle");
        }

        vehicle.setVehicleNumber(request.getVehicleNumber());
        vehicle.setVehicleType(Vehicle.VehicleType.valueOf(request.getVehicleType().toUpperCase()));
        vehicle.setBrand(request.getBrand());
        vehicle.setModel(request.getModel());
        vehicle.setColor(request.getColor());

        return mapToResponse(vehicleRepository.save(vehicle));
    }

    public void deleteVehicle(Long id, String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found"));

        if (!vehicle.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to modify this vehicle");
        }

        try {
            vehicleRepository.delete(vehicle);
        } catch (Exception e) {
            throw new BadRequestException("Cannot delete vehicle. It may be linked to bookings.");
        }
    }

    public void setDefaultVehicle(Long id, String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found"));

        if (!vehicle.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to modify this vehicle");
        }

        List<Vehicle> allVehicles = vehicleRepository.findByUserOrderByCreatedAtDesc(user);
        for (Vehicle v : allVehicles) {
            if (v.getId().equals(vehicle.getId())) {
                v.setIsDefault(true);
            } else {
                v.setIsDefault(false);
            }
            vehicleRepository.save(v);
        }
    }
}
