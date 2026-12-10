package com.retailnova.order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
    @Query("select coalesce(sum(o.totalAmount),0) from SalesOrder o where o.status <> 'CANCELLED'")
    java.math.BigDecimal totalRevenue();
    long countByStatus(String status);
    List<SalesOrder> findTop10ByOrderByCreatedAtDesc();
}
