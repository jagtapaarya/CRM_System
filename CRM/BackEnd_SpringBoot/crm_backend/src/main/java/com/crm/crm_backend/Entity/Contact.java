
package com.crm.crm_backend.Entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "contacts")
public class Contact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_name", nullable = false)
    private String customerName;

    private String email;
    private String phone;
    private String company;

    // Enquiry details transferred from Lead
    private String requirementType;
    private String productServiceName;

    @Column(length = 2000)
    private String requirements;

    private Integer quantity;
    private Double estimatedBudget;
    private LocalDate expectedPurchaseDate;

    private String category = "NEW";
    private String activityStatus = "ACTIVE";
    private boolean activityStatusManuallySet = false;

    private LocalDateTime lastActivityAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "salesperson_id")
    private User salesperson;

    public Contact() {}

    @PrePersist
    protected void onCreate() {
        if (lastActivityAt == null) {
            lastActivityAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getCompany() { return company; }
    public void setCompany(String company) {
        this.company = company;
    }

    public String getRequirementType() {
        return requirementType;
    }
    public void setRequirementType(String requirementType) {
        this.requirementType = requirementType;
    }

    public String getProductServiceName() {
        return productServiceName;
    }
    public void setProductServiceName(String productServiceName) {
        this.productServiceName = productServiceName;
    }

    public String getRequirements() { return requirements; }
    public void setRequirements(String requirements) {
        this.requirements = requirements;
    }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Double getEstimatedBudget() {
        return estimatedBudget;
    }
    public void setEstimatedBudget(Double estimatedBudget) {
        this.estimatedBudget = estimatedBudget;
    }

    public LocalDate getExpectedPurchaseDate() {
        return expectedPurchaseDate;
    }
    public void setExpectedPurchaseDate(LocalDate expectedPurchaseDate) {
        this.expectedPurchaseDate = expectedPurchaseDate;
    }

    public String getCategory() { return category; }
    public void setCategory(String category) {
        this.category = category;
    }

    public String getActivityStatus() { return activityStatus; }
    public void setActivityStatus(String activityStatus) {
        this.activityStatus = activityStatus;
    }

    public boolean isActivityStatusManuallySet() {
        return activityStatusManuallySet;
    }

    public void setActivityStatusManuallySet(
            boolean activityStatusManuallySet) {
        this.activityStatusManuallySet = activityStatusManuallySet;
    }

    public LocalDateTime getLastActivityAt() {
        return lastActivityAt;
    }
    public void setLastActivityAt(LocalDateTime lastActivityAt) {
        this.lastActivityAt = lastActivityAt;
    }

    public User getSalesperson() { return salesperson; }
    public void setSalesperson(User salesperson) {
        this.salesperson = salesperson;
    }

    public void updateActivityStatusAutomatically() {

        if (activityStatusManuallySet || lastActivityAt == null) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();

        long days = java.time.Duration.between(
                lastActivityAt, now
        ).toDays();

        if (days <= 30) {
            activityStatus = "ACTIVE";
        } else if (days <= 60) {
            activityStatus = "NEEDS_ATTENTION";
        } else {
            activityStatus = "INACTIVE";
        }
    }
}
