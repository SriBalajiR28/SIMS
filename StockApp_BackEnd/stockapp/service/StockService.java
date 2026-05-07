package com.stockapp.stockapp.service;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.stockapp.stockapp.entity.AuditLog;
import com.stockapp.stockapp.entity.Product;
import com.stockapp.stockapp.entity.StockAlert;
import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.entity.WarehouseStock;
import com.stockapp.stockapp.repository.AuditLogRepository;
import com.stockapp.stockapp.repository.ProductRepository;
import com.stockapp.stockapp.repository.StockAlertRepository;
import com.stockapp.stockapp.repository.WarehouseStockRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StockService {

    private final ProductRepository        productRepository;
    private final WarehouseStockRepository stockRepository;
    private final StockAlertRepository     alertRepository;
    private final AuditLogRepository       auditLogRepository;

    // ── Get all products with stock quantity ──────────────────────────
    public Map<String, Object> getProducts(String search, String category,
                                            int page, int limit, User user) {
        checkPermission(user, "view_stock");
        String s = (search != null && !search.isBlank()) ? search : null;
        String c = (category != null && !category.isBlank()) ? category : null;

        Page<Product> result = productRepository.findWithFilters(s, c,
                PageRequest.of(page - 1, limit,
                Sort.by(Sort.Direction.DESC, "createdAt")));

        // ── Include warehouse quantity in every item ──────────────────
        List<Map<String, Object>> items = result.getContent().stream()
                .map(p -> toDtoWithStock(p))
                .toList();

        return Map.of(
            "items",      items,
            "total",      result.getTotalElements(),
            "page",       page,
            "limit",      limit,
            "totalPages", result.getTotalPages()
        );
    }

    // ── Get single product with image and stock ───────────────────────
    public Map<String, Object> getProduct(Long id, User user) {
        checkPermission(user, "view_stock");
        Product p = findProduct(id);
        Map<String, Object> dto = new HashMap<>(toDtoWithStock(p));
        if (p.getImageData() != null) {
            dto.put("imageBase64", "data:" + p.getImageMime() + ";base64,"
                    + Base64.getEncoder().encodeToString(p.getImageData()));
        }
        return dto;
    }

    // ── DTO with warehouse stock quantity ─────────────────────────────
    private Map<String, Object> toDtoWithStock(Product p) {
        // Get current warehouse stock quantity
        int qty = stockRepository.findByProductId(p.getId())
                .map(WarehouseStock::getQuantity)
                .orElse(0);

        Map<String, Object> map = new HashMap<>();
        map.put("id",        p.getId());
        map.put("name",      p.getName());
        map.put("sku",       p.getSku() != null ? p.getSku() : "");
        map.put("category",  p.getCategory() != null ? p.getCategory() : "");
        map.put("threshold", p.getLowStockThreshold());
        map.put("hasImage",  p.getImageData() != null);
        map.put("quantity",  qty);       // ← REAL warehouse quantity
        map.put("createdAt", p.getCreatedAt().toString());
        return map;
    }

    // ── Permission check ──────────────────────────────────────────────
    public void checkPermission(User user, String permission) {
        // Admin bypasses all checks
        if (user.getRole() == User.Role.ADMIN) return;

        Map<String, Boolean> restrictions = user.getRestrictions();

        // If no restrictions set — deny everything except view
        if (restrictions == null) {
            if (!permission.equals("view_stock"))
                throw new SecurityException(
                    "Permission denied: " + permission + ". Contact admin.");
            return;
        }

        Boolean allowed = restrictions.get(permission);

        // If key missing or explicitly false — deny
        if (allowed == null || !allowed) {
            throw new SecurityException(
                "You do not have permission to: "
                + permission.replace("_", " ")
                + ". Contact your administrator.");
        }
    }

    // ── Create product ────────────────────────────────────────────────
    @Transactional
    public Map<String, Object> createProduct(String name, String sku,
                                              String description,
                                              Integer threshold,
                                              BigDecimal price,
                                              String category,
                                              MultipartFile image,
                                              User user) throws IOException {
        checkPermission(user, "add_stock");

        if (sku != null && !sku.isBlank() && productRepository.existsBySku(sku))
            throw new IllegalArgumentException("SKU already exists.");

        Product p = Product.builder()
                .name(name).sku(sku).description(description)
                .category(category)
                .lowStockThreshold(threshold != null ? threshold : 10)
                .build();

        if (image != null && !image.isEmpty()) {
            p.setImageData(image.getBytes());
            p.setImageMime(image.getContentType());
        }

        p = productRepository.save(p);

        // Create warehouse stock record with 0 quantity
        stockRepository.save(WarehouseStock.builder()
                .product(p).quantity(0).build());

        audit(user, "CREATE_PRODUCT", "products", p.getId(),
              "Created: " + name);
        return toDtoWithStock(p);
    }

    @Transactional
    public Map<String, Object> updateProduct(Long id, String name, String sku,
                                              String description,
                                              Integer threshold,
                                              String category,
                                              MultipartFile image,
                                              User user) throws IOException {
        checkPermission(user, "edit_stock");
        Product p = findProduct(id);

        if (sku != null && !sku.isBlank()
                && !sku.equals(p.getSku())
                && productRepository.existsBySku(sku))
            throw new IllegalArgumentException("SKU already exists.");

        p.setName(name);
        p.setSku(sku != null && !sku.isBlank() ? sku : null);
        p.setDescription(description);
        p.setCategory(category);
        if (threshold != null) p.setLowStockThreshold(threshold);
        if (image != null && !image.isEmpty()) {
            p.setImageData(image.getBytes());
            p.setImageMime(image.getContentType());
        }

        p = productRepository.save(p);
        audit(user, "UPDATE_PRODUCT", "products", p.getId(),
              "Updated: " + name);
        return toDtoWithStock(p);
    }

    @Transactional
    public void deleteProduct(Long id, User user) {
        checkPermission(user, "delete_stock");
        Product p = findProduct(id);
        stockRepository.findByProductId(id)
                       .ifPresent(stockRepository::delete);
        productRepository.delete(p);
        audit(user, "DELETE_PRODUCT", "products", id,
              "Deleted: " + p.getName());
    }

    @Transactional
    public void adjustStock(Long productId, int qty,
                             String reason, User user) {
        checkPermission(user, "edit_stock");
        WarehouseStock stock = stockRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException(
                        "Stock record not found."));
        int newQty = stock.getQuantity() + qty;
        if (newQty < 0)
            throw new IllegalArgumentException("Insufficient stock.");
        stock.setQuantity(newQty);
        stock.setUpdatedAt(LocalDateTime.now());
        stockRepository.save(stock);
        checkAndFireAlert(stock.getProduct(), newQty);
        audit(user, "ADJUST_STOCK", "warehouse_stock", productId,
              "qty: " + qty + " | reason: " + reason);
    }

    public void checkAndFireAlert(Product product, int currentQty) {
        if (currentQty < product.getLowStockThreshold()) {
            alertRepository.save(StockAlert.builder()
                    .product(product).currentQty(currentQty)
                    .threshold(product.getLowStockThreshold()).build());
        }
    }

    public List<StockAlert> getAlerts() {
        return alertRepository.findByResolvedFalseOrderByCreatedAtDesc();
    }

    public long getAlertCount() {
        return alertRepository.countByResolvedFalse();
    }

    @Transactional
    public void resolveAlert(Long alertId) {
        StockAlert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found."));
        alert.setResolved(true);
        alertRepository.save(alert);
    }

    public List<String> getCategories() {
        return productRepository.findAllCategories();
    }

    // ── Private helpers ───────────────────────────────────────────────
    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Product not found: " + id));
    }

    private void audit(User user, String action, String entity,
                        Long entityId, String details) {
        auditLogRepository.save(AuditLog.builder()
                .userId(user.getId())
                .userEmail(user.getEmail())
                .action(action).entity(entity)
                .entityId(entityId).details(details)
                .build());
    }
}