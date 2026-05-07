package com.stockapp.stockapp.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.stockapp.stockapp.entity.AuditLog;
import com.stockapp.stockapp.entity.Product;
import com.stockapp.stockapp.entity.PurchaseOrder;
import com.stockapp.stockapp.entity.PurchaseOrderItem;
import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.repository.AuditLogRepository;
import com.stockapp.stockapp.repository.ProductRepository;
import com.stockapp.stockapp.repository.PurchaseOrderRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PurchaseService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final ProductRepository       productRepository;
    private final AuditLogRepository      auditLogRepository;

    // ── Create purchase order ─────────────────────────────────────────────────
    @Transactional
    public PurchaseOrder createOrder(String supplier,
                                      List<Map<String, Object>> items, User user) {
        PurchaseOrder order = PurchaseOrder.builder()
                .supplier(supplier).createdBy(user).build();

        List<PurchaseOrderItem> orderItems = new ArrayList<>();
        for (Map<String, Object> item : items) {
            Long productId = Long.valueOf(item.get("productId").toString());
            int qty        = Integer.parseInt(item.get("quantity").toString());

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new RuntimeException(
                            "Product not found: " + productId));

            orderItems.add(PurchaseOrderItem.builder()
                    .purchaseOrder(order)
                    .product(product)
                    .expectedQty(qty)
                    .build());
        }

        order.setItems(orderItems);
        PurchaseOrder saved = purchaseOrderRepository.save(order);

        auditLogRepository.save(AuditLog.builder()
                .userId(user.getId()).userEmail(user.getEmail())
                .action("CREATE_PURCHASE_ORDER").entity("purchase_orders")
                .entityId(saved.getId()).details("Supplier: " + supplier)
                .build());

        return saved;
    }

    // ── Get all orders ────────────────────────────────────────────────────────
    public List<PurchaseOrder> getAllOrders() {
        return purchaseOrderRepository.findAllByOrderByCreatedAtDesc();
    }

    // ── Get PENDING orders only ───────────────────────────────────────────────
    public List<PurchaseOrder> getPendingOrders() {
        return purchaseOrderRepository
                .findByStatusOrderByCreatedAtDesc(PurchaseOrder.Status.PENDING);
    }

    // ── Get single order by ID ────────────────────────────────────────────────
    public PurchaseOrder getOrderById(Long id) {
        return purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Purchase order not found: " + id));
    }
}