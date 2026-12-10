package com.crm.crm_backend.Entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;

    @Entity
    @Table(name = "reports")
    public class Report {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "report_name", nullable = false)
        private String reportName;

        private String reportType;

        @Column(name = "created_at")
        private LocalDateTime createdAt;

        @PrePersist
        protected void onCreate() {
            createdAt = LocalDateTime.now();
        }
    }


