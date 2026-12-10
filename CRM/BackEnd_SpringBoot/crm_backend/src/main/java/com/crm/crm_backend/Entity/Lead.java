package com.crm.crm_backend.Entity;
import jakarta.persistence.*;

@Entity
@Table(name = "leads")
public class Lead {



        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "lead_name", nullable = false, length = 150)
        private String leadName;

        private String email;
        private String phone;
        private String source;

        private Integer score = 0;

        private String status;
    }


