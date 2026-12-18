
package com.crm.crm_backend.Entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "leads")
public class Lead {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lead_name")
    private String leadName;

    private String email;
    private String phone;
    private String company;

    @Column(name = "requirement_type")
    private String requirementType;

    @Column(name = "product_service_name")
    private String productServiceName;

    @Column(length = 2000)
    private String requirements;

    private Integer quantity;

    @Column(name = "estimated_budget")
    private Double estimatedBudget;

    @Column(name = "expected_purchase_date")
    private LocalDate expectedPurchaseDate;

    private String status = "NEW";

    // Identifies whether the enquiry came from a Lead or Customer.
    @Column(name = "origin_type")
    private String originType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "salesperson_id")
    private User salesperson;

    public Lead() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getLeadName() { return leadName; }
    public void setLeadName(String leadName) { this.leadName = leadName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getRequirementType() { return requirementType; }
    public void setRequirementType(String requirementType) {
        this.requirementType = requirementType;
    }

    public String getProductServiceName() { return productServiceName; }
    public void setProductServiceName(String productServiceName) {
        this.productServiceName = productServiceName;
    }

    public String getRequirements() { return requirements; }
    public void setRequirements(String requirements) {
        this.requirements = requirements;
    }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Double getEstimatedBudget() { return estimatedBudget; }
    public void setEstimatedBudget(Double estimatedBudget) {
        this.estimatedBudget = estimatedBudget;
    }

    public LocalDate getExpectedPurchaseDate() {
        return expectedPurchaseDate;
    }

    public void setExpectedPurchaseDate(LocalDate expectedPurchaseDate) {
        this.expectedPurchaseDate = expectedPurchaseDate;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getOriginType() { return originType; }
    public void setOriginType(String originType) {
        this.originType = originType;
    }

    public User getSalesperson() { return salesperson; }
    public void setSalesperson(User salesperson) {
        this.salesperson = salesperson;
    }
}
