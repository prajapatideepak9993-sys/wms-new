package com.warehouse.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "products")
@Data
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String sku;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

    private Integer quantity;

    private String batchNumber;

    @Column(nullable = false)
    private LocalDate MFGDate;

    @Column(nullable = false)
    private Double purchasePrice = 0.0;

    @Column(nullable = false)
    private Double sellingPrice = 0.0;

    private String productImage;
}
