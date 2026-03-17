package com.parkease.config;

import com.parkease.model.User;
import com.parkease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        initializeAdmin();
        initializeUser();
    }

    private void initializeAdmin() {
        if (!userRepository.existsByEmail("jehan@gmail.com")) {
            User admin = User.builder()
                    .name("Jehan")
                    .email("jehan@gmail.com")
                    .password(passwordEncoder.encode("Jehan@123"))
                    .phone("1234567890")
                    .role(User.Role.ADMIN)
                    .isActive(true)
                    .build();
            userRepository.save(admin);
            log.info("Admin account initialized: jehan@gmail.com / Jehan@123");
        }
    }

    private void initializeUser() {
        if (!userRepository.existsByEmail("user@gmail.com")) {
            User user = User.builder()
                    .name("Demo User")
                    .email("user@gmail.com")
                    .password(passwordEncoder.encode("User@123"))
                    .phone("0987654321")
                    .role(User.Role.USER)
                    .isActive(true)
                    .build();
            userRepository.save(user);
            log.info("Demo user account initialized: user@gmail.com / User@123");
        }
    }
}
