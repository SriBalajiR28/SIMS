// 4. WarehouseStockRepository.java
package com.stockapp.stockapp.repository;

import com.stockapp.stockapp.entity.WarehouseStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface WarehouseStockRepository extends JpaRepository<WarehouseStock, Long> {
    Optional<WarehouseStock> findByProductId(Long productId);
}