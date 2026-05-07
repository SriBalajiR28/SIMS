package com.stockapp.stockapp.config;

import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner createDefaultAdmin() {
        return args -> {
            boolean adminExists = userRepository.findAll()
                    .stream()
                    .anyMatch(u -> u.getRole() == User.Role.ADMIN);

            if (!adminExists) {
                User admin = User.builder()
                        .name("Super Admin")
                        .email("Admin@gmail.com")
                        .username("admin")
                        .passwordHash(passwordEncoder.encode("Admin@1234"))
                        .role(User.Role.ADMIN)
                        .registered(true)
                        .restrictions(Map.of(
                            "view_stock",   true,
                            "add_stock",    true,
                            "edit_stock",   true,
                            "delete_stock", true
                        ))
                        .build();

                userRepository.save(admin);
                log.info("========================================");
                log.info("  Default Admin Created Successfully");
                log.info("  Email    : Admin@gmail.com");
                log.info("  Password : Admin@1234");
                log.info("  Change password after first login!");
                log.info("========================================");
            } else {
                log.info("Admin already exists — skipping creation.");
            }
        };
    }
}