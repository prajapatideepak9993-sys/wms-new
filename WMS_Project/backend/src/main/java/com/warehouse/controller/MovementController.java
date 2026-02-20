package com.warehouse.controller;

import com.warehouse.model.MovementType;
import com.warehouse.model.StockMovement;
import com.warehouse.service.MovementService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/movements")
@RequiredArgsConstructor
public class MovementController {
    private final MovementService movementService;

    @PostMapping
    public StockMovement recordMovement(@RequestBody MovementRequest request) {
        return movementService.recordMovement(
                request.getProductId(),
                request.getType(),
                request.getQuantity(),
                request.getRemarks(),
                request.getQualityCheckPassed());
    }

    @Data
    public static class MovementRequest {
        private Long productId;
        private MovementType type;
        private Integer quantity;
        private String remarks;
        private Boolean qualityCheckPassed;
    }
}
