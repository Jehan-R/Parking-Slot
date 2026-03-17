package com.parkease.repository;

import com.parkease.model.Booking;
import com.parkease.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long>, JpaSpecificationExecutor<Booking> {
    
    Page<Booking> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    
    Page<Booking> findByUserAndStatusOrderByCreatedAtDesc(User user, Booking.BookingStatus status, Pageable pageable);

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.slot.id = :slotId " +
           "AND b.status IN ('PENDING', 'CONFIRMED', 'ACTIVE') " +
           "AND ((b.startTime < :endTime AND b.endTime > :startTime))")
    boolean existsOverlappingBooking(@Param("slotId") Long slotId, 
                                     @Param("startTime") LocalDateTime startTime, 
                                     @Param("endTime") LocalDateTime endTime);

    long countByStatus(Booking.BookingStatus status);

    List<Booking> findTop5ByOrderByCreatedAtDesc();

    java.util.Optional<Booking> findTopByOrderByCreatedAtDesc();

    @Query(value = "SELECT COALESCE(SUM(b.total_amount), 0) FROM bookings b WHERE b.status IN ('CONFIRMED', 'COMPLETED') AND DATE(b.created_at) = CURDATE()", nativeQuery = true)
    java.math.BigDecimal getTodayRevenue();

    @Query(value = "SELECT COALESCE(SUM(b.total_amount), 0) FROM bookings b WHERE b.status IN ('CONFIRMED', 'COMPLETED') AND MONTH(b.created_at) = MONTH(NOW()) AND YEAR(b.created_at) = YEAR(NOW())", nativeQuery = true)
    java.math.BigDecimal getMonthlyRevenue();
}
