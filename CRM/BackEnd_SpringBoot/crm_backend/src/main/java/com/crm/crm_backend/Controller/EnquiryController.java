
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.Lead;
import com.crm.crm_backend.Entity.User;
import com.crm.crm_backend.Entity.Role;
import com.crm.crm_backend.Repository.LeadRepository;
import com.crm.crm_backend.Repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/enquiries")
@CrossOrigin(
        origins = "http://localhost:4200",
        allowCredentials = "true"
)
public class EnquiryController {

    private final LeadRepository leadRepository;
    private final UserRepository userRepository;

    public EnquiryController(
            LeadRepository leadRepository,
            UserRepository userRepository) {
        this.leadRepository = leadRepository;
        this.userRepository = userRepository;
    }

    // LEAD/CUSTOMER: SUBMIT A NEW ENQUIRY
    @PostMapping
    @Transactional
    public ResponseEntity<?> submitEnquiry(
            @RequestBody Map<String, Object> data) {

        try {
            String email = text(data.get("email"));

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() ->
                            new RuntimeException("Account not found"));

            if (user.getRole() != Role.LEAD &&
                    user.getRole() != Role.CUSTOMER) {
                throw new RuntimeException(
                        "Only Lead and Customer accounts can submit enquiries");
            }

            String product = text(data.get("productServiceName"));
            String requirements = text(data.get("requirements"));

            if (product.isBlank() || requirements.isBlank()) {
                throw new RuntimeException(
                        "Product/Service and Requirements are required");
            }

            Lead enquiry = new Lead();

            enquiry.setLeadName(user.getName());
            enquiry.setEmail(user.getEmail());
            enquiry.setPhone(
                    data.get("phone") != null
                            ? text(data.get("phone"))
                            : user.getPhone()
            );

            enquiry.setCompany(text(data.get("company")));
            enquiry.setRequirementType(
                    text(data.get("requirementType")));
            enquiry.setProductServiceName(product);
            enquiry.setRequirements(requirements);

            if (data.get("quantity") != null) {
                int quantity = Integer.parseInt(
                        data.get("quantity").toString());

                if (quantity <= 0) {
                    throw new RuntimeException(
                            "Quantity must be greater than zero");
                }

                enquiry.setQuantity(quantity);
            }

            if (data.get("estimatedBudget") != null &&
                    !data.get("estimatedBudget").toString().isBlank()) {
                enquiry.setEstimatedBudget(
                        Double.parseDouble(
                                data.get("estimatedBudget").toString()));
            }

            if (data.get("expectedPurchaseDate") != null &&
                    !data.get("expectedPurchaseDate").toString().isBlank()) {
                enquiry.setExpectedPurchaseDate(
                        LocalDate.parse(
                                data.get("expectedPurchaseDate").toString()));
            }

            enquiry.setOriginType(user.getRole().name());
            enquiry.setStatus("NEW");

            Lead saved = leadRepository.save(enquiry);

            return ResponseEntity.ok(toMap(saved));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            e.getMessage() == null
                                    ? "Unable to submit enquiry"
                                    : e.getMessage()));
        }
    }

    // LEAD/CUSTOMER: VIEW THEIR OWN ENQUIRIES
    @GetMapping("/mine/{email}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getMyEnquiries(
            @PathVariable String email) {

        Optional<User> user = userRepository.findByEmail(email);

        if (user.isEmpty() ||
                (user.get().getRole() != Role.LEAD &&
                        user.get().getRole() != Role.CUSTOMER)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Account not found"));
        }

        List<Map<String, Object>> result =
                leadRepository.findByEmailOrderByIdDesc(email)
                        .stream()
                        .map(this::toMap)
                        .toList();

        return ResponseEntity.ok(result);
    }

    // ADMIN: VIEW ALL ENQUIRIES
    @GetMapping("/admin")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllEnquiries() {

        return leadRepository.findAll()
                .stream()
                .sorted(Comparator.comparing(
                        Lead::getId,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(this::toMap)
                .toList();
    }

    // ADMIN: ASSIGN SALESPERSON
    @PutMapping("/{enquiryId}/assign/{salespersonId}")
    @Transactional
    public ResponseEntity<?> assignSalesperson(
            @PathVariable Long enquiryId,
            @PathVariable Long salespersonId) {

        Optional<Lead> enquiryOptional =
                leadRepository.findById(enquiryId);

        if (enquiryOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Optional<User> salespersonOptional =
                userRepository.findById(salespersonId);

        if (salespersonOptional.isEmpty() ||
                salespersonOptional.get().getRole() != Role.SALES) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Valid salesperson account not found"));
        }

        Lead enquiry = enquiryOptional.get();
        enquiry.setSalesperson(salespersonOptional.get());

        if ("NEW".equalsIgnoreCase(enquiry.getStatus())) {
            enquiry.setStatus("CONTACTED");
        }

        Lead saved = leadRepository.save(enquiry);

        return ResponseEntity.ok(toMap(saved));
    }
    // ADMIN: GET ALL SALESPERSON ACCOUNTS

    @GetMapping("/salespeople")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getSalespeople() {

        return userRepository.findAll()
                .stream()
                .filter(user -> user.getRole() == Role.SALES)
                .map(user -> {
                    Map<String, Object> data = new LinkedHashMap<>();
                    data.put("id", user.getId());
                    data.put("name", user.getName());
                    data.put("email", user.getEmail());
                    return data;
                })
                .toList();
    }
    private String text(Object value) {
        return value == null ? "" : value.toString().trim();
    }

    private Map<String, Object> toMap(Lead enquiry) {

        Map<String, Object> data = new LinkedHashMap<>();

        data.put("id", enquiry.getId());
        data.put("leadName", enquiry.getLeadName());
        data.put("email", enquiry.getEmail());
        data.put("phone", enquiry.getPhone());
        data.put("company", enquiry.getCompany());
        data.put("requirementType", enquiry.getRequirementType());
        data.put("productServiceName", enquiry.getProductServiceName());
        data.put("requirements", enquiry.getRequirements());
        data.put("quantity", enquiry.getQuantity());
        data.put("estimatedBudget", enquiry.getEstimatedBudget());
        data.put("expectedPurchaseDate",
                enquiry.getExpectedPurchaseDate());
        data.put("status", enquiry.getStatus());
        data.put("originType", enquiry.getOriginType());

        if (enquiry.getSalesperson() != null) {
            data.put("salespersonId",
                    enquiry.getSalesperson().getId());
            data.put("salespersonName",
                    enquiry.getSalesperson().getName());
        } else {
            data.put("salespersonId", null);
            data.put("salespersonName", null);
        }

        return data;
    }
}
