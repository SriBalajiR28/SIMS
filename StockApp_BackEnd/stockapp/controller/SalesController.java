package com.stockapp.stockapp.controller;

import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.service.SalesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SalesController {

    private final SalesService salesService;

    @PostMapping("/orders")
    public ResponseEntity<?> createSale(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User user) {
        try {
            String customer = (String) body.get("customer");
            List<Map<String, Object>> items =
                (List<Map<String, Object>>) body.get("items");
            return ResponseEntity.status(201).body(
                salesService.createSale(customer, items, user)
            );
        } catch (IllegalArgumentException e) {
            // Insufficient stock error
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/orders")
    public ResponseEntity<?> getSalesHistory(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(salesService.getSalesHistory(page, limit));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<?> getSaleById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(salesService.getSaleById(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}