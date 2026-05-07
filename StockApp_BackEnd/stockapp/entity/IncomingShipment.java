package com.stockapp.stockapp.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;

@Entity
@Table(name = "incoming_shipments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class IncomingShipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)   // ← EAGER so order details load
    @JoinColumn(name = "purchase_order_id", nullable = false)
    private PurchaseOrder purchaseOrder;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Status status = Status.PENDING;

    @Column(name = "inspection_notes", columnDefinition = "TEXT")
    private String inspectionNotes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "received_by",
                foreignKey = @ForeignKey(
                    foreignKeyDefinition =
                    "FOREIGN KEY (received_by) REFERENCES users(id) ON DELETE SET NULL"
                ))
    @JsonIgnore
    private User receivedBy;

    @Column(name = "received_at")
    private LocalDateTime receivedAt;

    public enum Status { PENDING, APPROVED, REJECTED }
}