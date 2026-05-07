package com.stockapp.stockapp.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.stockapp.stockapp.entity.AuditLog;
import com.stockapp.stockapp.entity.IncomingShipment;
import com.stockapp.stockapp.entity.PurchaseOrder;
import com.stockapp.stockapp.entity.PurchaseOrderItem;
import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.entity.WarehouseStock;
import com.stockapp.stockapp.repository.AuditLogRepository;
import com.stockapp.stockapp.repository.IncomingShipmentRepository;
import com.stockapp.stockapp.repository.PurchaseOrderRepository;
import com.stockapp.stockapp.repository.WarehouseStockRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class IncomingService {

    private final PurchaseOrderRepository    purchaseOrderRepository;
    private final IncomingShipmentRepository shipmentRepository;
    private final WarehouseStockRepository   stockRepository;
    private final AuditLogRepository         auditLogRepository;
    private final StockService               stockService;

    // ── Receive a shipment ────────────────────────────────────────────────────
    @Transactional
    public IncomingShipment receiveShipment(Long orderId, String notes, User user) {
        PurchaseOrder order = purchaseOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Purchase order not found."));

        if (order.getStatus() != PurchaseOrder.Status.PENDING)
            throw new IllegalStateException("Order is not in PENDING status.");

        IncomingShipment shipment = IncomingShipment.builder()
                .purchaseOrder(order)
                .status(IncomingShipment.Status.PENDING)
                .inspectionNotes(notes)
                .receivedBy(user)
                .receivedAt(LocalDateTime.now())
                .build();

        return shipmentRepository.save(shipment);
    }

    // ── Approve shipment → auto-increment warehouse stock ────────────────────
    @Transactional
    public void approveShipment(Long shipmentId, User user) {
        IncomingShipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new RuntimeException("Shipment not found."));

        shipment.setStatus(IncomingShipment.Status.APPROVED);
        shipmentRepository.save(shipment);

        PurchaseOrder order = shipment.getPurchaseOrder();
        order.setStatus(PurchaseOrder.Status.RECEIVED);

        for (PurchaseOrderItem item : order.getItems()) {
            WarehouseStock stock = stockRepository
                    .findByProductId(item.getProduct().getId())
                    .orElseThrow(() -> new RuntimeException("Stock record not found."));

            int newQty = stock.getQuantity() + item.getReceivedQty();
            stock.setQuantity(newQty);
            stock.setUpdatedAt(LocalDateTime.now());
            stockRepository.save(stock);
            stockService.checkAndFireAlert(item.getProduct(), newQty);
        }

        purchaseOrderRepository.save(order);

        auditLogRepository.save(AuditLog.builder()
                .userId(user.getId()).userEmail(user.getEmail())
                .action("APPROVE_SHIPMENT").entity("incoming_shipments")
                .entityId(shipmentId).details("Approved. Stock updated.")
                .build());
    }

    // ── Reject shipment → no stock change ────────────────────────────────────
    @Transactional
    public void rejectShipment(Long shipmentId, String reason, User user) {
        IncomingShipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new RuntimeException("Shipment not found."));

        shipment.setStatus(IncomingShipment.Status.REJECTED);
        shipment.setInspectionNotes(reason);
        shipmentRepository.save(shipment);

        PurchaseOrder order = shipment.getPurchaseOrder();
        order.setStatus(PurchaseOrder.Status.REJECTED);
        purchaseOrderRepository.save(order);

        auditLogRepository.save(AuditLog.builder()
                .userId(user.getId()).userEmail(user.getEmail())
                .action("REJECT_SHIPMENT").entity("incoming_shipments")
                .entityId(shipmentId).details("Rejected: " + reason)
                .build());
    }

    // ── Get ALL shipments ─────────────────────────────────────────────────────
    public List<IncomingShipment> getAllShipments() {
        return shipmentRepository.findAll();
    }

    // ── Get only PENDING shipments ────────────────────────────────────────────
    public List<IncomingShipment> getPendingShipments() {
        return shipmentRepository
                .findByStatusOrderByReceivedAtDesc(IncomingShipment.Status.PENDING);
    }
}