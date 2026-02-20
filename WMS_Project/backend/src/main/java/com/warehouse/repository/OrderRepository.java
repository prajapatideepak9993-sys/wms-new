package com.warehouse.repository;

import com.warehouse.model.Order;
import com.warehouse.model.OrderType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByType(OrderType type);

    List<Order> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
}
