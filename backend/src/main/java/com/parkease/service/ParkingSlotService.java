package com.parkease.service;

import com.parkease.dto.request.CreateSlotRequest;
import com.parkease.dto.request.UpdateSlotRequest;
import com.parkease.dto.response.SlotResponse;
import com.parkease.exception.BadRequestException;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.model.ParkingSlot;
import com.parkease.repository.ParkingSlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ParkingSlotService {

    private final ParkingSlotRepository slotRepository;

    public SlotResponse mapToResponse(ParkingSlot slot) {
        return SlotResponse.builder()
                .id(slot.getId())
                .slotNumber(slot.getSlotNumber())
                .floor(slot.getFloor())
                .zone(slot.getZone())
                .slotType(slot.getSlotType().name())
                .status(slot.getStatus().name())
                .pricePerHour(slot.getPricePerHour())
                .description(slot.getDescription())
                .build();
    }

    public List<SlotResponse> getAllSlots(String status, String type, String zone, String search) {
        Specification<ParkingSlot> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            if (status != null && !status.isEmpty() && !status.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(root.get("status"), ParkingSlot.SlotStatus.valueOf(status.toUpperCase())));
            }
            if (type != null && !type.isEmpty() && !type.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(root.get("slotType"), ParkingSlot.SlotType.valueOf(type.toUpperCase())));
            }
            if (zone != null && !zone.isEmpty() && !zone.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(root.get("zone"), zone));
            }
            if (search != null && !search.isEmpty()) {
                predicates.add(cb.like(cb.lower(root.get("slotNumber")), "%" + search.toLowerCase() + "%"));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return slotRepository.findAll(spec).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public SlotResponse getSlotById(Long id) {
        return slotRepository.findById(id)
                .map(this::mapToResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));
    }

    public SlotResponse createSlot(CreateSlotRequest request) {
        if (slotRepository.existsBySlotNumber(request.getSlotNumber())) {
            throw new BadRequestException("Slot number already exists");
        }

        ParkingSlot slot = ParkingSlot.builder()
                .slotNumber(request.getSlotNumber())
                .floor(request.getFloor())
                .zone(request.getZone())
                .slotType(ParkingSlot.SlotType.valueOf(request.getSlotType().toUpperCase()))
                .status(ParkingSlot.SlotStatus.AVAILABLE)
                .pricePerHour(request.getPricePerHour())
                .description(request.getDescription())
                .build();

        return mapToResponse(slotRepository.save(slot));
    }

    public SlotResponse updateSlot(Long id, UpdateSlotRequest request) {
        ParkingSlot slot = slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (!slot.getSlotNumber().equals(request.getSlotNumber()) && slotRepository.existsBySlotNumber(request.getSlotNumber())) {
            throw new BadRequestException("Slot number already exists");
        }

        slot.setSlotNumber(request.getSlotNumber());
        slot.setFloor(request.getFloor());
        slot.setZone(request.getZone());
        slot.setSlotType(ParkingSlot.SlotType.valueOf(request.getSlotType().toUpperCase()));
        slot.setPricePerHour(request.getPricePerHour());
        slot.setDescription(request.getDescription());
        
        if (request.getStatus() != null) {
            slot.setStatus(ParkingSlot.SlotStatus.valueOf(request.getStatus().toUpperCase()));
        }

        return mapToResponse(slotRepository.save(slot));
    }

    public void deleteSlot(Long id) {
        ParkingSlot slot = slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (slot.getStatus() == ParkingSlot.SlotStatus.BOOKED) {
            throw new BadRequestException("Cannot delete a booked slot");
        }
        
        try {
            slotRepository.delete(slot);
        } catch (Exception e) {
            throw new BadRequestException("Cannot delete slot as it has associated records (bookings, etc.)");
        }
    }

    public void updateStatus(Long id, String statusStr) {
        ParkingSlot slot = slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));
        
        ParkingSlot.SlotStatus newStatus = ParkingSlot.SlotStatus.valueOf(statusStr.toUpperCase());
        slot.setStatus(newStatus);
        slotRepository.save(slot);
    }
}
