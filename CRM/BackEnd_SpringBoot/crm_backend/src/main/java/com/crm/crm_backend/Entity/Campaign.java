package com.crm.crm_backend.Entity;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "campaigns")

public class Campaign {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(nullable = false)
        private String name;

        private String type;

        private BigDecimal budget;

        private BigDecimal roi;
    }


