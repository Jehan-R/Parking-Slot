package com.parkease.util;

import com.parkease.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@RequiredArgsConstructor
public class BookingRefGenerator {

    private final BookingRepository bookingRepository;
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");
    private LocalDate currentDate = LocalDate.now();
    private AtomicInteger sequence = new AtomicInteger(1);

    @PostConstruct
    public void init() {
        refreshSequence();
    }

    public synchronized String generateBookingRef() {
        LocalDate today = LocalDate.now();
        if (!today.isEqual(currentDate)) {
            currentDate = today;
            sequence.set(1);
        }
        
        String datePart = today.format(DATE_FORMATTER);
        String sequencePart = String.format("%04d", sequence.getAndIncrement());
        
        return "PK-" + datePart + "-" + sequencePart;
    }

    private void refreshSequence() {
        bookingRepository.findTopByOrderByCreatedAtDesc().ifPresent(lastBooking -> {
            String ref = lastBooking.getBookingRef();
            if (ref != null && ref.startsWith("PK-")) {
                String[] parts = ref.split("-");
                if (parts.length == 3) {
                    String datePart = parts[1];
                    String seqPart = parts[2];
                    
                    LocalDate lastBookingDate = LocalDate.parse(datePart, DATE_FORMATTER);
                    if (lastBookingDate.isEqual(currentDate)) {
                        sequence.set(Integer.parseInt(seqPart) + 1);
                    }
                }
            }
        });
    }
}
