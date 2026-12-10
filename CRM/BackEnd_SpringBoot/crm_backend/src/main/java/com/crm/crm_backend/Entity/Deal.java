package com.crm.crm_backend.Entity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "deals")

    public class Deal {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "contact_id", nullable = false)
        private Contact contact;

        private BigDecimal amount;

        private String status;

        @Column(name = "closing_date")
        private LocalDate closingDate;
    }


