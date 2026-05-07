package com.stockapp.stockapp.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.stockapp.stockapp.entity.PurchaseOrder;
import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.service.PurchaseService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/purchase")
@RequiredArgsConstructor
public class PurchaseController {

    private final PurchaseService purchaseService;

    @PostMapping("/orders")
    public ResponseEntity<?> createOrder(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User user) {
        try {
            String supplier = (String) body.get("supplier");
            List<Map<String, Object>> items =
                (List<Map<String, Object>>) body.get("items");
            return ResponseEntity.status(201).body(
                purchaseService.createOrder(supplier, items, user)
            );
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/orders/pending")
    public ResponseEntity<?> getPendingOrders() {
        try {
            List<PurchaseOrder> orders = purchaseService.getPendingOrders();
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            // This will show the real error in console
            e.printStackTrace();
            return ResponseEntity.status(500)
                   .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/orders")
    public ResponseEntity<?> getAllOrders() {
        try {
            return ResponseEntity.ok(purchaseService.getAllOrders());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                   .body(Map.of("error", e.getMessage()));
        }
    }	

    @GetMapping("/orders/{id}")
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(purchaseService.getOrderById(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}