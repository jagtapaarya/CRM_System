
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.Lead;
import com.crm.crm_backend.Repository.LeadRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/leads")
@CrossOrigin(origins = "http://localhost:4200")
public class LeadController {

    private final LeadRepository leadRepository;

    public LeadController(LeadRepository leadRepository) {
        this.leadRepository = leadRepository;
    }

    // Get all leads for Admin
    @GetMapping("/admin")
    public List<Map<String, Object>> getAllLeads() {

        List<Lead> leads = leadRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();

        for (Lead lead : leads) {
            Map<String, Object> data = new java.util.LinkedHashMap<>();

            data.put("id", lead.getId());
            data.put("leadName", lead.getLeadName());
            data.put("email", lead.getEmail());
            data.put("phone", lead.getPhone());
            data.put("requirements", lead.getRequirements());
            data.put("quantity", lead.getQuantity());
            data.put("estimatedBudget", lead.getEstimatedBudget());
            data.put("expectedPurchaseDate", lead.getExpectedPurchaseDate());
            data.put("status", lead.getStatus());

            result.add(data);
        }

        return result;
    }

    // Add new lead
    @PostMapping("/admin")
    public ResponseEntity<?> addLead(@RequestBody Map<String, Object> data) {

        Lead lead = new Lead();

        lead.setLeadName((String) data.get("leadName"));
        lead.setEmail((String) data.get("email"));
        lead.setPhone((String) data.get("phone"));
        lead.setRequirements((String) data.get("requirements"));

        if (data.get("quantity") != null) {
            lead.setQuantity(Integer.valueOf(data.get("quantity").toString()));
        }

        if (data.get("estimatedBudget") != null) {
            lead.setEstimatedBudget(Double.valueOf(data.get("estimatedBudget").toString()));
        }

        if (data.get("expectedPurchaseDate") != null &&
                !data.get("expectedPurchaseDate").toString().isEmpty()) {
            lead.setExpectedPurchaseDate(
                    LocalDate.parse(data.get("expectedPurchaseDate").toString())
            );
        }

        lead.setStatus(data.get("status") != null
                ? data.get("status").toString()
                : "NEW");

        Lead savedLead = leadRepository.save(lead);

        return ResponseEntity.ok(Map.of(
                "message", "Lead added successfully!",
                "id", savedLead.getId()
        ));
    }

    // Edit existing lead
    @PutMapping("/admin/{id}")
    public ResponseEntity<?> updateLead(
            @PathVariable Long id,
            @RequestBody Map<String, Object> data) {

        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lead not found!"));

        lead.setLeadName((String) data.get("leadName"));
        lead.setEmail((String) data.get("email"));
        lead.setPhone((String) data.get("phone"));
        lead.setRequirements((String) data.get("requirements"));

        if (data.get("quantity") != null) {
            lead.setQuantity(Integer.valueOf(data.get("quantity").toString()));
        } else {
            lead.setQuantity(null);
        }

        if (data.get("estimatedBudget") != null) {
            lead.setEstimatedBudget(Double.valueOf(data.get("estimatedBudget").toString()));
        } else {
            lead.setEstimatedBudget(null);
        }

        if (data.get("expectedPurchaseDate") != null &&
                !data.get("expectedPurchaseDate").toString().isEmpty()) {
            lead.setExpectedPurchaseDate(
                    LocalDate.parse(data.get("expectedPurchaseDate").toString())
            );
        } else {
            lead.setExpectedPurchaseDate(null);
        }

        lead.setStatus((String) data.get("status"));

        leadRepository.save(lead);

        return ResponseEntity.ok(Map.of(
                "message", "Lead updated successfully!"
        ));
    }

    // Delete lead
    @DeleteMapping("/admin/{id}")
    public ResponseEntity<?> deleteLead(@PathVariable Long id) {

        if (!leadRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        leadRepository.deleteById(id);

        return ResponseEntity.ok(Map.of(
                "message", "Lead deleted successfully!"
        ));
    }
}
