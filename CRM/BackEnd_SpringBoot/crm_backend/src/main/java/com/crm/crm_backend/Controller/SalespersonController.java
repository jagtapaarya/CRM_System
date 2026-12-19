
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.Deal;
import com.crm.crm_backend.Entity.FollowUp;
import com.crm.crm_backend.Entity.Lead;
import com.crm.crm_backend.Entity.Role;
import com.crm.crm_backend.Entity.User;

import com.crm.crm_backend.Repository.DealRepository;
import com.crm.crm_backend.Repository.FollowUpRepository;
import com.crm.crm_backend.Repository.LeadRepository;
import com.crm.crm_backend.Repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/salesperson")
@CrossOrigin(
        origins = "http://localhost:4200",
        allowCredentials = "true"
)
public class SalespersonController {

    private final LeadRepository leadRepository;
    private final DealRepository dealRepository;
    private final UserRepository userRepository;
    private final FollowUpRepository followUpRepository;

    public SalespersonController(
            LeadRepository leadRepository,
            DealRepository dealRepository,
            UserRepository userRepository,
            FollowUpRepository followUpRepository) {

        this.leadRepository = leadRepository;
        this.dealRepository = dealRepository;
        this.userRepository = userRepository;
        this.followUpRepository = followUpRepository;
    }

    // VERIFY LOGGED-IN SALESPERSON
    private User getSalesperson(Long id) {

        Authentication auth = SecurityContextHolder
                .getContext()
                .getAuthentication();

        System.out.println("========== SALESPERSON DEBUG ==========");
        System.out.println("Requested ID: " + id);
        System.out.println("Authentication: " + auth);
        System.out.println("Authenticated: " +
                (auth != null && auth.isAuthenticated()));

        if (auth != null) {
            System.out.println("Logged-in username: " + auth.getName());
            System.out.println("Authorities: " + auth.getAuthorities());
        }

        System.out.println("=======================================");

        if (auth == null ||
                !auth.isAuthenticated() ||
                "anonymousUser".equals(auth.getPrincipal())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in"
            );
        }

        User loggedInUser = userRepository
                .findByEmail(auth.getName())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Account not found"
                        ));

        if (loggedInUser.getRole() != Role.SALES) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Salesperson access required"
            );
        }

        if (!loggedInUser.getId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access another salesperson's data"
            );
        }

        return loggedInUser;
    }

    // GET ASSIGNED LEAD
    private Lead getAssignedLead(Long leadId, Long salespersonId) {

        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() ->
                        new RuntimeException("Enquiry not found"));

        if (lead.getSalesperson() == null ||
                !lead.getSalesperson().getId().equals(salespersonId)) {

            throw new RuntimeException(
                    "This enquiry is not assigned to you"
            );
        }

        return lead;
    }

    // GET OWNED FOLLOW-UP
    private FollowUp getOwnedFollowUp(
            Long followUpId,
            Long salespersonId) {

        FollowUp followUp = followUpRepository.findById(followUpId)
                .orElseThrow(() ->
                        new RuntimeException("Follow-up not found"));

        if (followUp.getSalesperson() == null ||
                !followUp.getSalesperson().getId().equals(salespersonId)) {

            throw new RuntimeException(
                    "You cannot access this follow-up"
            );
        }

        return followUp;
    }

    // CONVERT FOLLOW-UP TO MAP
    private Map<String, Object> followUpToMap(FollowUp followUp) {

        Map<String, Object> map = new LinkedHashMap<>();

        map.put("id", followUp.getId());
        map.put("leadId", followUp.getLead().getId());
        map.put("leadName", followUp.getLead().getLeadName());
        map.put("email", followUp.getLead().getEmail());
        map.put("phone", followUp.getLead().getPhone());
        map.put("followUpDate", followUp.getFollowUpDate());
        map.put("notes", followUp.getNotes());
        map.put("status", followUp.getStatus());

        return map;
    }

    // GET ASSIGNED ENQUIRIES
    @GetMapping("/{id}/enquiries")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getAssignedEnquiries(
            @PathVariable Long id) {

        try {
            getSalesperson(id);

            List<Map<String, Object>> result = new ArrayList<>();

            for (Lead lead : leadRepository.findBySalespersonId(id)) {

                Map<String, Object> map = new LinkedHashMap<>();

                map.put("id", lead.getId());
                map.put("leadName", lead.getLeadName());
                map.put("email", lead.getEmail());
                map.put("phone", lead.getPhone());
                map.put("company", lead.getCompany());
                map.put("originType", lead.getOriginType());
                map.put("requirementType", lead.getRequirementType());
                map.put("productServiceName", lead.getProductServiceName());
                map.put("requirements", lead.getRequirements());
                map.put("quantity", lead.getQuantity());
                map.put("estimatedBudget", lead.getEstimatedBudget());
                map.put("expectedPurchaseDate",
                        lead.getExpectedPurchaseDate());
                map.put("status", lead.getStatus());

                result.add(map);
            }

            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // GET ASSIGNED DEALS
    @GetMapping("/{id}/deals")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getAssignedDeals(
            @PathVariable Long id) {

        try {
            getSalesperson(id);

            List<Map<String, Object>> result = new ArrayList<>();

            for (Deal deal : dealRepository.findBySalespersonId(id)) {

                Map<String, Object> map = new LinkedHashMap<>();

                map.put("id", deal.getId());
                map.put("contactId", deal.getContact().getId());
                map.put("customerName",
                        deal.getContact().getCustomerName());
                map.put("email", deal.getContact().getEmail());
                map.put("amount", deal.getAmount());
                map.put("status", deal.getStatus());
                map.put("closingDate", deal.getClosingDate());

                result.add(map);
            }

            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // SALESPERSON DASHBOARD SUMMARY
    @GetMapping("/{id}/summary")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getSummary(
            @PathVariable Long id) {

        try {
            getSalesperson(id);

            List<Lead> enquiries =
                    leadRepository.findBySalespersonId(id);

            List<Deal> deals =
                    dealRepository.findBySalespersonId(id);

            long newEnquiries = enquiries.stream()
                    .filter(e ->
                            "NEW".equalsIgnoreCase(e.getStatus()) ||
                                    "PENDING".equalsIgnoreCase(e.getStatus()))
                    .count();

            long inProgressEnquiries = enquiries.stream()
                    .filter(e -> {
                        String status = e.getStatus() == null
                                ? "" : e.getStatus().toUpperCase();

                        return status.equals("IN_PROGRESS") ||
                                status.equals("CONTACTED") ||
                                status.equals("QUALIFIED");
                    })
                    .count();

            long openDeals = deals.stream()
                    .filter(d ->
                            "OPEN".equalsIgnoreCase(d.getStatus()))
                    .count();

            long wonDeals = deals.stream()
                    .filter(d ->
                            "WON".equalsIgnoreCase(d.getStatus()))
                    .count();

            BigDecimal revenue = deals.stream()
                    .filter(d ->
                            "WON".equalsIgnoreCase(d.getStatus()))
                    .map(d -> d.getAmount() == null
                            ? BigDecimal.ZERO : d.getAmount())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Map<String, Object> summary = new LinkedHashMap<>();

            summary.put("totalEnquiries", enquiries.size());
            summary.put("newEnquiries", newEnquiries);
            summary.put("inProgressEnquiries", inProgressEnquiries);
            summary.put("totalDeals", deals.size());
            summary.put("openDeals", openDeals);
            summary.put("wonDeals", wonDeals);
            summary.put("totalRevenue", revenue);

            return ResponseEntity.ok(summary);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // GET SALESPERSON FOLLOW-UPS
    @GetMapping("/{id}/followups")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getFollowUps(
            @PathVariable Long id) {

        try {
            getSalesperson(id);

            List<Map<String, Object>> result = new ArrayList<>();

            for (FollowUp followUp :
                    followUpRepository
                            .findBySalespersonIdOrderByFollowUpDateAsc(id)) {

                result.add(followUpToMap(followUp));
            }

            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ADD FOLLOW-UP
    @PostMapping("/{id}/followups")
    @Transactional
    public ResponseEntity<?> addFollowUp(
            @PathVariable Long id,
            @RequestBody Map<String, Object> data) {

        try {
            User salesperson = getSalesperson(id);

            Long leadId = Long.valueOf(data.get("leadId").toString());

            Lead lead = getAssignedLead(leadId, id);

            if (data.get("followUpDate") == null ||
                    data.get("followUpDate").toString().isBlank()) {

                throw new RuntimeException(
                        "Follow-up date is required");
            }

            FollowUp followUp = new FollowUp();

            followUp.setLead(lead);
            followUp.setSalesperson(salesperson);

            followUp.setFollowUpDate(
                    LocalDate.parse(
                            data.get("followUpDate").toString()));

            followUp.setNotes(
                    data.get("notes") == null
                            ? "" : data.get("notes").toString());

            followUp.setStatus("PENDING");

            FollowUp saved = followUpRepository.save(followUp);

            return ResponseEntity.ok(followUpToMap(saved));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage() == null
                                    ? "Unable to add follow-up"
                                    : e.getMessage()
                    ));
        }
    }

    // UPDATE FOLLOW-UP
    @PutMapping("/{id}/followups/{followUpId}")
    @Transactional
    public ResponseEntity<?> updateFollowUp(
            @PathVariable Long id,
            @PathVariable Long followUpId,
            @RequestBody Map<String, Object> data) {

        try {
            getSalesperson(id);

            FollowUp followUp = getOwnedFollowUp(followUpId, id);

            if (data.containsKey("followUpDate")) {
                followUp.setFollowUpDate(
                        LocalDate.parse(
                                data.get("followUpDate").toString()));
            }

            if (data.containsKey("notes")) {
                followUp.setNotes(
                        data.get("notes") == null
                                ? "" : data.get("notes").toString());
            }

            if (data.containsKey("status")) {
                String status = data.get("status").toString()
                        .toUpperCase();

                if (!status.equals("PENDING") &&
                        !status.equals("COMPLETED")) {

                    throw new RuntimeException(
                            "Invalid follow-up status");
                }

                followUp.setStatus(status);
            }

            FollowUp updated = followUpRepository.save(followUp);

            return ResponseEntity.ok(followUpToMap(updated));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // DELETE FOLLOW-UP
    @DeleteMapping("/{id}/followups/{followUpId}")
    @Transactional
    public ResponseEntity<?> deleteFollowUp(
            @PathVariable Long id,
            @PathVariable Long followUpId) {

        try {
            getSalesperson(id);

            FollowUp followUp = getOwnedFollowUp(followUpId, id);

            followUpRepository.delete(followUp);

            return ResponseEntity.ok(
                    Map.of("message", "Follow-up deleted successfully"));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }
}
