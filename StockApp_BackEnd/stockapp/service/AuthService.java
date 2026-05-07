package com.stockapp.stockapp.service;


import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.stockapp.stockapp.entity.Otp;
import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.repository.OtpRepository;
import com.stockapp.stockapp.repository.UserRepository;
import com.stockapp.stockapp.util.JwtUtil;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final OtpRepository  otpRepository;
    private final JwtUtil         jwtUtil;
    private final EmailService    emailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.otp.expiry-minutes:10}")
    private int otpExpiryMinutes;

    private static final SecureRandom RANDOM = new SecureRandom();

    @Transactional
    public String requestOtp(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No account found for this email."));

        if (!user.isRegistered() && user.getRole() != User.Role.ADMIN)
            throw new IllegalStateException("NEEDS_REGISTRATION:" + email);

        otpRepository.deleteAllByEmail(email);

        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        otpRepository.save(Otp.builder()
                .email(email).code(code)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
                .build());

        emailService.sendOtp(email, code, otpExpiryMinutes);
        log.info("OTP for {} : {}", email, code); // remove in production
        return "OTP sent to " + email;
    }

    @Transactional
    public Map<String, Object> verifyOtp(String email, String code) {
        Otp otp = otpRepository
                .findTopByEmailAndUsedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
                        email, LocalDateTime.now())
                .orElseThrow(() -> new RuntimeException("Invalid or expired OTP."));

        if (!otp.getCode().equals(code))
            throw new RuntimeException("Incorrect OTP.");

        otp.setUsed(true);
        otpRepository.save(otp);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found."));

        String token = jwtUtil.generateToken(
                user.getId(), user.getEmail(),
                user.getRole().name(), user.getName());

        return Map.of(
        	    "token", token,
        	    "user", Map.of(
        	        "id",           user.getId(),
        	        "name",         user.getName() != null ? user.getName() : "",
        	        "email",        user.getEmail(),
        	        "username",     user.getUsername() != null ? user.getUsername() : "",
        	        "role",         user.getRole().name(),
        	        "userModules",  user.getUserModules() != null
        	                        ? user.getUserModules() : "PURCHASE_SALES",
        	        "restrictions", user.getRestrictions() != null
        	                        ? user.getRestrictions() : Map.of()
        	    )
        	);
    }

    @Transactional
    public String register(String email, String name, String username, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No account found. Contact admin."));

        if (user.isRegistered())
            throw new IllegalStateException("Already registered. Please log in.");

        if (username != null && userRepository.existsByUsername(username))
            throw new IllegalArgumentException("Username already taken.");

        user.setName(name);
        user.setUsername(username);
        if (password != null && !password.isBlank())
            user.setPasswordHash(passwordEncoder.encode(password));
        user.setRegistered(true);
        userRepository.save(user);
        return "Registration complete. You can now log in.";
    }
    @Transactional
    public Map<String, Object> loginWithCredentials(String identifier, String password) {

        if (identifier == null || identifier.isBlank())
            throw new RuntimeException("Please enter your username or email.");

        if (password == null || password.isBlank())
            throw new RuntimeException("Please enter your password.");

        // ── Find user by email OR username ────────────────────────────
        User user = null;

        if (identifier.contains("@")) {
            user = userRepository.findByEmail(identifier).orElse(null);
        }
        if (user == null) {
            user = userRepository.findByUsername(identifier).orElse(null);
        }
        if (user == null) {
            user = userRepository.findByEmail(identifier).orElse(null);
        }

        // ── User not found ────────────────────────────────────────────
        if (user == null) {
            throw new RuntimeException("No account found. Check your username or email.");
        }

        // ── No password set ───────────────────────────────────────────
        if (user.getPasswordHash() == null || user.getPasswordHash().isBlank()) {
            throw new RuntimeException("Password not set. Please complete registration first.");
        }

        // ── Wrong password ────────────────────────────────────────────
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Incorrect password. Please try again.");
        }

        // ── First-time user not registered yet ────────────────────────
        if (!user.isRegistered() && user.getRole() != User.Role.ADMIN) {
            throw new IllegalStateException("NEEDS_REGISTRATION:" + user.getEmail());
        }

        // ── All good — send OTP ───────────────────────────────────────
        String email = user.getEmail();
        otpRepository.deleteAllByEmail(email);

        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        otpRepository.save(Otp.builder()
                .email(email)
                .code(code)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
                .build());

        emailService.sendOtp(email, code, otpExpiryMinutes);
        log.info("OTP for {} ({}): {}", identifier, email, code);

        return Map.of(
            "message", "OTP sent to your email.",
            "email",   email
        );
    }
}