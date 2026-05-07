// 5. PurchaseOrderRepository.java
package com.stockapp.stockapp.repository;

import com.stockapp.stockapp.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    List<PurchaseOrder> findByStatusOrderByCreatedAtDesc(PurchaseOrder.Status status);
    List<PurchaseOrder> findAllByOrderByCreatedAtDesc();
    List<PurchaseOrder> findByStatus(String status);
}