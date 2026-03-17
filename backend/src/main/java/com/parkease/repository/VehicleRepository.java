package com.parkease.repository;

import com.parkease.model.User;
import com.parkease.model.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByUserOrderByCreatedAtDesc(User user);
    boolean existsByVehicleNumberAndUser_IdNot(String vehicleNumber, Long userId);
}
