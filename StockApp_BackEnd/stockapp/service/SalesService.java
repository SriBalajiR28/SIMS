package com.stockapp.stockapp.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.stockapp.stockapp.entity.AuditLog;
import com.stockapp.stockapp.entity.SalesOrder;
import com.stockapp.stockapp.entity.SalesOrderItem;
import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.entity.WarehouseStock;
import com.stockapp.stockapp.repository.AuditLogRepository;
import com.stockapp.stockapp.repository.ProductRepository;
import com.stockapp.stockapp.repository.SalesOrderRepository;
import com.stockapp.stockapp.repository.WarehouseStockRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SalesService {

    private final SalesOrderRepository     salesOrderRepository;
    private final ProductRepository        productRepository;
    private final WarehouseStockRepository stockRepository;
    private final AuditLogRepository       auditLogRepository;
    private final StockService             stockService;

    // ── Create sale and auto-deduct warehouse stock ───────────────────────────
    @Transactional
    public SalesOrder createSale(String customer,
                                  List<Map<String, Object>> items, User user) {
        SalesOrder order = SalesOrder.builder()
                .customer(customer).createdBy(user).build();

        List<SalesOrderItem> orderItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (Map<String, Object> item : items) {
            Long productId  = Long.valueOf(item.get("productId").toString());
            int qty         = Integer.parseInt(item.get("quantity").toString());
            BigDecimal price = new BigDecimal(item.get("unitPrice").toString());

            WarehouseStock stock = stockRepository.findByProductId(productId)
                    .orElseThrow(() -> new RuntimeException(
                            "Stock not found for product " + productId));

            if (stock.getQuantity() < qty)
                throw new IllegalArgumentException(
                    "Insufficient stock for: " + stock.getProduct().getName()
                    + ". Available: " + stock.getQuantity());

            // Deduct stock
            stock.setQuantity(stock.getQuantity() - qty);
            stock.setUpdatedAt(LocalDateTime.now());
            stockRepository.save(stock);

            // Check if alert needs to fire
            stockService.checkAndFireAlert(stock.getProduct(), stock.getQuantity());

            SalesOrderItem soi = SalesOrderItem.builder()
                    .salesOrder(order)
                    .product(stock.getProduct())
                    .quantity(qty)
                    .unitPrice(price)
                    .build();
            orderItems.add(soi);
            total = total.add(price.multiply(BigDecimal.valueOf(qty)));
        }

        order.setTotalAmount(total);
        order.setItems(orderItems);
        SalesOrder saved = salesOrderRepository.save(order);

        auditLogRepository.save(AuditLog.builder()
                .userId(user.getId()).userEmail(user.getEmail())
                .action("CREATE_SALE").entity("sales_orders")
                .entityId(saved.getId()).details("Total: " + total)
                .build());

        return saved;
    }

    // ── Get paginated sales history ───────────────────────────────────────────
    public Page<SalesOrder> getSalesHistory(int page, int limit) {
        return salesOrderRepository.findAllByOrderByCreatedAtDesc(
                PageRequest.of(page - 1, limit));
    }

    // ── Get single sale by ID ─────────────────────────────────────────────────
    public SalesOrder getSaleById(Long id) {
        return salesOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sale not found: " + id));
    }
}