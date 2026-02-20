package com.warehouse.service;

import com.warehouse.model.MovementType;
import com.warehouse.model.Order;
import com.warehouse.model.OrderItem;
import com.warehouse.model.OrderStatus;
import com.warehouse.model.OrderType;
import com.warehouse.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final MovementService movementService;

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public List<Order> getOrdersByType(OrderType type) {
        return orderRepository.findByType(type);
    }

    public List<Order> getOrdersByDateRange(LocalDateTime start, LocalDateTime end) {
        return orderRepository.findByCreatedAtBetween(start, end);
    }

    @Transactional
    public Order createOrder(Order order) {
        order.setCreatedAt(LocalDateTime.now());
        if (order.getStatus() == null) {
            order.setStatus(OrderStatus.PENDING);
        }

        // Default type to SALE if null (for legacy orders)
        if (order.getType() == null) {
            order.setType(OrderType.SALE);
        }

        Order savedOrder = orderRepository.save(order);

        for (OrderItem item : order.getItems()) {
            MovementType movementType = (order.getType() == OrderType.PURCHASE)
                    ? MovementType.IN
                    : MovementType.OUT;

            movementService.recordMovement(
                    item.getProduct().getId(),
                    movementType,
                    item.getQuantity(),
                    (order.getType() == OrderType.PURCHASE ? "Purchase #" : "Order #") + savedOrder.getId(),
                    null);
        }

        return savedOrder;
    }

    public Order updateOrderStatus(Long orderId, OrderStatus status) {
        if (orderId == null)
            throw new IllegalArgumentException("Order ID cannot be null");
        Order order = orderRepository.findById(orderId).orElseThrow();
        order.setStatus(status);
        return orderRepository.save(order);
    }
}
