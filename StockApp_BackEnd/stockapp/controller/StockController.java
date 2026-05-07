package com.stockapp.stockapp.controller;

import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.service.StockService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/stock")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;

    // GET /api/stock — requires view_stock
    @GetMapping
    public ResponseEntity<?> listProducts(
            @RequestParam(required=false) String search,
            @RequestParam(required=false) String category,
            @RequestParam(defaultValue="1") int page,
            @RequestParam(defaultValue="20") int limit,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(
                stockService.getProducts(search, category, page, limit, user));
        } catch (SecurityException e) {
            return ResponseEntity.status(403)
                   .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // GET /api/stock/{id} — requires view_stock
    @GetMapping("/{id}")
    public ResponseEntity<?> getProduct(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(stockService.getProduct(id, user));
        } catch (SecurityException e) {
            return ResponseEntity.status(403)
                   .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // POST /api/stock — requires add_stock
    @PostMapping
    public ResponseEntity<?> createProduct(
            @RequestParam String name,
            @RequestParam(required=false) String sku,
            @RequestParam(required=false) String description,
            @RequestParam(required=false) Integer threshold,
            @RequestParam(required=false) BigDecimal price,
            @RequestParam(required=false) String category,
            @RequestParam(required=false) MultipartFile image,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.status(201).body(
                stockService.createProduct(name, sku, description,
                    threshold, price, category, image, user));
        } catch (SecurityException e) {
            return ResponseEntity.status(403)
                   .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // PUT /api/stock/{id} — requires edit_stock
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(
            @PathVariable Long id,
            @RequestParam String name,
            @RequestParam(required=false) String sku,
            @RequestParam(required=false) String description,
            @RequestParam(required=false) Integer threshold,
            @RequestParam(required=false) String category,
            @RequestParam(required=false) MultipartFile image,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(
                stockService.updateProduct(id, name, sku,
                    description, threshold, category, image, user));
        } catch (SecurityException e) {
            return ResponseEntity.status(403)
                   .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // DELETE /api/stock/{id} — requires delete_stock
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        try {
            if (user == null)
                return ResponseEntity.status(401)
                       .body(Map.of("error", "Not authenticated."));

            // ── Permission check happens inside service ──────────────
            stockService.deleteProduct(id, user);
            return ResponseEntity.ok(Map.of("message", "Product deleted."));

        } catch (SecurityException e) {
            // Returns 403 when delete_stock = false
            return ResponseEntity.status(403)
                   .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // POST /api/stock/{id}/adjust — requires edit_stock
    @PostMapping("/{id}/adjust")
    public ResponseEntity<?> adjustStock(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User user) {
        try {
            int qty = Integer.parseInt(body.get("quantity").toString());
            String reason = (String) body.getOrDefault("reason", "");
            stockService.adjustStock(id, qty, reason, user);
            return ResponseEntity.ok(Map.of("message",
                "Stock adjusted successfully."));
        } catch (SecurityException e) {
            return ResponseEntity.status(403)
                   .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // GET /api/stock/alerts
    @GetMapping("/alerts")
    public ResponseEntity<?> getAlerts(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(stockService.getAlerts());
    }

    // GET /api/stock/alerts/count
    @GetMapping("/alerts/count")
    public ResponseEntity<?> getAlertCount() {
        return ResponseEntity.ok(
            Map.of("count", stockService.getAlertCount()));
    }

    // PUT /api/stock/alerts/{id}/resolve
    @PutMapping("/alerts/{id}/resolve")
    public ResponseEntity<?> resolveAlert(@PathVariable Long id) {
        try {
            stockService.resolveAlert(id);
            return ResponseEntity.ok(Map.of("message", "Alert resolved."));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                   .body(Map.of("error", e.getMessage()));
        }
    }

    // GET /api/stock/categories
    @GetMapping("/categories")
    public ResponseEntity<?> getCategories() {
        return ResponseEntity.ok(stockService.getCategories());
    }
}