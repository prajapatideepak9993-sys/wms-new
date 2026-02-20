package com.warehouse.service;

import com.warehouse.model.MovementType;
import com.warehouse.model.StockMovement;
import com.warehouse.repository.StockMovementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class MovementService {
    private final StockMovementRepository movementRepository;
    private final InventoryService inventoryService;

    @Transactional
    public StockMovement recordMovement(Long productId, MovementType type, Integer quantity, String remarks,
            Boolean qualityCheckPassed) {
        StockMovement movement = new StockMovement();
        movement.setProduct(inventoryService.getProductById(productId));
        movement.setType(type);
        movement.setQuantity(quantity);
        movement.setMovementDate(LocalDateTime.now());
        movement.setRemarks(remarks);
        movement.setQualityCheckPassed(qualityCheckPassed);

        int multiplier = (type == MovementType.IN) ? 1 : -1;
        inventoryService.updateStock(productId, quantity * multiplier);

        return movementRepository.save(movement);
    }
}
