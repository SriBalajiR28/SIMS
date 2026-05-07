package com.stockapp.stockapp.controller;

import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.service.IncomingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/incoming")
@RequiredArgsConstructor
public class IncomingController {

    private final IncomingService incomingService;

    @PostMapping("/receive/{orderId}")
    public ResponseEntity<?> receiveShipment(
            @PathVariable Long orderId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User user) {
        try {
            String notes = (String) body.getOrDefault("notes", "");
            return ResponseEntity.status(201).body(
                incomingService.receiveShipment(orderId, notes, user)
            );
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/approve/{shipmentId}")
    public ResponseEntity<?> approveShipment(
            @PathVariable Long shipmentId,
            @AuthenticationPrincipal User user) {
        try {
            incomingService.approveShipment(shipmentId, user);
            return ResponseEntity.ok(Map.of(
                "message", "Shipment approved. Stock updated in warehouse."
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/reject/{shipmentId}")
    public ResponseEntity<?> rejectShipment(
            @PathVariable Long shipmentId,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {
        try {
            String reason = body.getOrDefault("reason", "No reason provided");
            incomingService.rejectShipment(shipmentId, reason, user);
            return ResponseEntity.ok(Map.of("message", "Shipment rejected."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/shipments")
    public ResponseEntity<?> getAllShipments() {
        return ResponseEntity.ok(incomingService.getAllShipments());
    }

    @GetMapping("/shipments/pending")
    public ResponseEntity<?> getPendingShipments() {
        return ResponseEntity.ok(incomingService.getPendingShipments());
    }
}