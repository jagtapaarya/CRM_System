package com.crm.crm_backend.Entity;
import jakarta.persistence.*;

    @Entity
    @Table(name = "support_tickets")
    public class SupportTicket {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "customer_id", nullable = false)
        private Contact customer;

        @Column(nullable = false)
        private String subject;

        private String priority;

        private String status;
    }


