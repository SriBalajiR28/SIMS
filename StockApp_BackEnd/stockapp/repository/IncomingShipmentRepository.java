// 9. IncomingShipmentRepository.java
package com.stockapp.stockapp.repository;

import com.stockapp.stockapp.entity.IncomingShipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface IncomingShipmentRepository extends JpaRepository<IncomingShipment, Long> {
    List<IncomingShipment> findByPurchaseOrderId(Long orderId);
    List<IncomingShipment> findByStatusOrderByReceivedAtDesc(IncomingShipment.Status status);
}