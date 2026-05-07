// 10. StockAlertRepository.java
package com.stockapp.stockapp.repository;

import com.stockapp.stockapp.entity.StockAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StockAlertRepository extends JpaRepository<StockAlert, Long> {
    List<StockAlert> findByResolvedFalseOrderByCreatedAtDesc();
    long countByResolvedFalse();
}