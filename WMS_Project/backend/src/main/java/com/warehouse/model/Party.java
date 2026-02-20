package com.warehouse.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "parties")
@Data
public class Party {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PartyType type;

    private String email;

    private String phone;

    private String address;

    private String taxNumber; // e.g., GST or PAN
}
