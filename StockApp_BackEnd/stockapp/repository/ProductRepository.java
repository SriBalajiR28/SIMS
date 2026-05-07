// 3. ProductRepository.java
package com.stockapp.stockapp.repository;

import com.stockapp.stockapp.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("SELECT p FROM Product p WHERE " +
           "(:search IS NULL OR p.name LIKE %:search% OR p.sku LIKE %:search%) AND " +
           "(:category IS NULL OR p.category = :category)")
    Page<Product> findWithFilters(@Param("search") String search,
                                   @Param("category") String category,
                                   Pageable pageable);

    boolean existsBySku(String sku);

    @Query("SELECT DISTINCT p.category FROM Product p " +
           "WHERE p.category IS NOT NULL ORDER BY p.category")
    List<String> findAllCategories();
}