// 7. SalesOrderRepository.java
package com.stockapp.stockapp.repository;

import com.stockapp.stockapp.entity.SalesOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
    Page<SalesOrder> findAllByOrderByCreatedAtDesc(Pageable pageable);
}