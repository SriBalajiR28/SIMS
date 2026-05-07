package com.stockapp.stockapp.controller;

import com.stockapp.stockapp.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // ── NEW: Login with username/email + password, then sends OTP ─────
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        try {
            Map<String, Object> result = authService.loginWithCredentials(
                body.get("identifier"),
                body.get("password")
            );
            return ResponseEntity.ok(result);

        } catch (IllegalStateException e) {
            // First-time user needs registration
            if (e.getMessage().startsWith("NEEDS_REGISTRATION:")) {
                String email = e.getMessage().split(":", 2)[1];
                return ResponseEntity.status(403).body(Map.of(
                    "error", "needs_registration",
                    "email", email
                ));
            }
            return ResponseEntity.status(401)
                   .body(Map.of("error", e.getMessage()));

        } catch (RuntimeException e) {
            // Wrong password, user not found, etc.
            return ResponseEntity.status(401)
                   .body(Map.of("error", e.getMessage()));

        } catch (Exception e) {
            return ResponseEntity.status(500)
                   .body(Map.of("error", "Something went wrong. Please try again."));
        }
    }

    // ── Existing: Request OTP by email ────────────────────────────────
    @PostMapping("/request-otp")
    public ResponseEntity<?> requestOtp(@RequestBody Map<String, String> body) {
        try {
            String msg = authService.requestOtp(body.get("email"));
            return ResponseEntity.ok(Map.of("message", msg));
        } catch (IllegalStateException e) {
            if (e.getMessage().startsWith("NEEDS_REGISTRATION:")) {
                String email = e.getMessage().split(":", 2)[1];
                return ResponseEntity.status(403).body(Map.of(
                    "error", "needs_registration", "email", email));
            }
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // ── Existing: Verify OTP ──────────────────────────────────────────
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(
                authService.verifyOtp(body.get("email"), body.get("otp")));
        } catch (Exception e) {
            return ResponseEntity.status(401)
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // ── Existing: Register ────────────────────────────────────────────
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        try {
            String msg = authService.register(
                body.get("email"), body.get("name"),
                body.get("username"), body.get("password"));
            return ResponseEntity.ok(Map.of("message", msg));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }
}