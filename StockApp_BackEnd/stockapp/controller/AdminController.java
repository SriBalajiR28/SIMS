package com.stockapp.stockapp.controller;


import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.service.AdminService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @PostMapping("/users")
    public ResponseEntity<?> createUser(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User admin) {
        try {
            if (admin == null)
                return ResponseEntity.status(401)
                       .body(Map.of("error", "Not authenticated."));

            Map<String, Object> result = adminService.createUser(
                (String) body.get("email"),
                (String) body.get("username"),
                (Map<String, Boolean>) body.get("restrictions"),
                body.get("userModules"),   // ← passes String or List
                admin.getId()
            );
            return ResponseEntity.status(201).body(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> listUsers() {
        return ResponseEntity.ok(adminService.listUsers());
    }

    @PutMapping("/users/{id}/restrictions")
    public ResponseEntity<?> updateRestrictions(@PathVariable Long id,
                                                  @RequestBody Map<String, Object> body,
                                                  @AuthenticationPrincipal User admin) {
        try {
            adminService.updateRestrictions(id, (Map<String, Boolean>) body.get("restrictions"),
                    admin.getId());
            return ResponseEntity.ok(Map.of("message", "Permissions updated."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
 // PUT /api/admin/users/{id} — Update user module and details
    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User admin) {
        try {
            Map<String, Object> result = adminService.updateUser(
                id, body, admin.getId()
            );
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            @AuthenticationPrincipal User admin) {
        try {
            if (admin == null) {
                return ResponseEntity.status(401)
                       .body(Map.of("error", "Not authenticated."));
            }
            // Prevent admin from deleting themselves
            if (id.equals(admin.getId())) {
                return ResponseEntity.badRequest()
                       .body(Map.of("error", "Cannot delete your own account."));
            }
            adminService.deleteUser(id, admin.getId());
            return ResponseEntity.ok(Map.of("message", "User deleted successfully."));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/audit")
    public ResponseEntity<?> getAuditLog() {
        return ResponseEntity.ok(adminService.getAuditLog());
    }
}