
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.Lead;
import com.crm.crm_backend.Entity.User;
import com.crm.crm_backend.Repository.LeadRepository;
import com.crm.crm_backend.Repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/leads")
@CrossOrigin(
        origins = "http://localhost:4200",
        allowCredentials = "true"
)
public class LeadController {

    private final LeadRepository leadRepository;
    private final UserRepository userRepository;

    public LeadController(
            LeadRepository leadRepository,
            UserRepository userRepository
    ) {
        this.leadRepository = leadRepository;
        this.userRepository = userRepository;
    }

    // ============================
    // LEAD PORTAL: GET OWN ENQUIRIES
    // ============================

    @GetMapping("/my")
    public ResponseEntity<?> getMyLeads(Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(401).build();
        }

        String email = authentication.getName();

        List<Map<String, Object>> result = new ArrayList<>();

        for (Lead lead :
                leadRepository.findByEmailOrderByIdDesc(email)) {
            result.add(convertToMap(lead));
        }

        return ResponseEntity.ok(result);
    }

    // ============================
    // LEAD PORTAL: SUBMIT ENQUIRY
    // ============================

    @PostMapping("/my")
    public ResponseEntity<?> submitMyLead(
            @RequestBody Map<String, Object> data,
            Authentication authentication
    ) {
        try {
            if (authentication == null) {
                return ResponseEntity.status(401).build();
            }

            String email = authentication.getName();

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() ->
                            new RuntimeException("Logged-in user not found")
                    );

            if (!user.getRole().name().equals("LEAD")) {
                return ResponseEntity.status(403).body(
                        Map.of("message", "Lead account required")
                );
            }

            Lead lead = new Lead();

            // Identity comes from the authenticated account.
            lead.setLeadName(user.getName());
            lead.setEmail(user.getEmail());
            lead.setPhone(user.getPhone());

            lead.setCompany(stringValue(data.get("company")));
            lead.setRequirementType(
                    stringValue(data.get("requirementType"))
            );
            lead.setProductServiceName(
                    stringValue(data.get("productServiceName"))
            );
            lead.setRequirements(
                    stringValue(data.get("requirements"))
            );

            if (data.get("quantity") != null &&
                    !data.get("quantity").toString().isBlank()) {
                lead.setQuantity(
                        Integer.valueOf(data.get("quantity").toString())
                );
            }

            if (data.get("estimatedBudget") != null &&
                    !data.get("estimatedBudget").toString().isBlank()) {
                lead.setEstimatedBudget(
                        Double.valueOf(
                                data.get("estimatedBudget").toString()
                        )
                );
            }

            if (data.get("expectedPurchaseDate") != null &&
                    !data.get("expectedPurchaseDate").toString().isBlank()) {
                lead.setExpectedPurchaseDate(
                        LocalDate.parse(
                                data.get("expectedPurchaseDate").toString()
                        )
                );
            }

            // Lead cannot choose their own status or salesperson.
            lead.setStatus("NEW");
            lead.setOriginType("LEAD");

            Lead savedLead = leadRepository.save(lead);

            return ResponseEntity.ok(convertToMap(savedLead));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            e.getMessage() == null
                                    ? "Unable to submit enquiry"
                                    : e.getMessage()
                    )
            );
        }
    }

    private String stringValue(Object value) {
        return value == null ? "" : value.toString().trim();
    }

    // ============================
    // ADMIN: GET ALL LEADS
    // ============================

    @GetMapping("/admin")
    public ResponseEntity<List<Map<String, Object>>> getAllLeads() {

        List<Map<String, Object>> result = new ArrayList<>();

        for (Lead lead : leadRepository.findAll()) {
            if ("CONVERTED".equalsIgnoreCase(lead.getStatus())) {
                continue;
            }

            result.add(convertToMap(lead));
        }

        return ResponseEntity.ok(result);
    }

    // ============================
    // ADMIN: ADD LEAD
    // ============================

    @PostMapping("/admin")
    public ResponseEntity<?> addLead(
            @RequestBody Map<String, Object> data
    ) {
        try {
            Lead lead = new Lead();
            updateLeadFields(lead, data);

            if (data.get("salespersonId") != null &&
                    !data.get("salespersonId").toString().isBlank()) {
                assignSalesperson(lead, data.get("salespersonId"));
            }

            if (lead.getStatus() == null ||
                    lead.getStatus().isBlank()) {
                lead.setStatus("NEW");
            }

            if (lead.getOriginType() == null ||
                    lead.getOriginType().isBlank()) {
                lead.setOriginType("LEAD");
            }

            return ResponseEntity.ok(
                    convertToMap(leadRepository.save(lead))
            );

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }

    // ============================
    // ADMIN: UPDATE LEAD
    // ============================

    @PutMapping("/admin/{id}")
    public ResponseEntity<?> updateLead(
            @PathVariable Long id,
            @RequestBody Map<String, Object> data
    ) {
        Optional<Lead> optionalLead = leadRepository.findById(id);

        if (optionalLead.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {
            Lead lead = optionalLead.get();
            updateLeadFields(lead, data);

            if (data.containsKey("salespersonId")) {
                Object salespersonId = data.get("salespersonId");

                if (salespersonId == null ||
                        salespersonId.toString().isBlank()) {
                    lead.setSalesperson(null);
                } else {
                    assignSalesperson(lead, salespersonId);
                }
            }

            return ResponseEntity.ok(
                    convertToMap(leadRepository.save(lead))
            );

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }

    // ============================
    // ADMIN: DELETE LEAD
    // ============================

    @DeleteMapping("/admin/{id}")
    public ResponseEntity<?> deleteLead(@PathVariable Long id) {

        if (!leadRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        leadRepository.deleteById(id);

        return ResponseEntity.ok(
                Map.of("message", "Lead deleted successfully")
        );
    }

    // ============================
    // UPDATE LEAD FIELDS
    // ============================

    private void updateLeadFields(
            Lead lead,
            Map<String, Object> data
    ) {
        if (data.containsKey("leadName"))
            lead.setLeadName(stringValue(data.get("leadName")));

        if (data.containsKey("email"))
            lead.setEmail(stringValue(data.get("email")));

        if (data.containsKey("phone"))
            lead.setPhone(stringValue(data.get("phone")));

        if (data.containsKey("company"))
            lead.setCompany(stringValue(data.get("company")));

        if (data.containsKey("requirementType"))
            lead.setRequirementType(
                    stringValue(data.get("requirementType"))
            );

        if (data.containsKey("productServiceName"))
            lead.setProductServiceName(
                    stringValue(data.get("productServiceName"))
            );

        if (data.containsKey("requirements"))
            lead.setRequirements(
                    stringValue(data.get("requirements"))
            );

        if (data.containsKey("quantity"))
            lead.setQuantity(data.get("quantity") == null ||
                    data.get("quantity").toString().isBlank()
                    ? null
                    : Integer.valueOf(data.get("quantity").toString())
            );

        if (data.containsKey("estimatedBudget"))
            lead.setEstimatedBudget(data.get("estimatedBudget") == null ||
                            data.get("estimatedBudget").toString().isBlank()
                            ? null
                            : Double.valueOf(
                            data.get("estimatedBudget").toString()
                    )
            );

        if (data.containsKey("expectedPurchaseDate"))
            lead.setExpectedPurchaseDate(
                    data.get("expectedPurchaseDate") == null ||
                            data.get("expectedPurchaseDate").toString().isBlank()
                            ? null
                            : LocalDate.parse(
                            data.get("expectedPurchaseDate").toString()
                    )
            );

        if (data.containsKey("status"))
            lead.setStatus(stringValue(data.get("status")));

        if (data.containsKey("originType"))
            lead.setOriginType(stringValue(data.get("originType")));
    }

    // ============================
    // ASSIGN SALESPERSON
    // ============================

    private void assignSalesperson(
            Lead lead,
            Object salespersonId
    ) {
        Long id = Long.valueOf(salespersonId.toString());

        User salesperson = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Salesperson not found")
                );

        if (salesperson.getRole() == null ||
                !salesperson.getRole().name().equals("SALES")) {
            throw new RuntimeException(
                    "Selected user is not a salesperson"
            );
        }

        lead.setSalesperson(salesperson);
    }

    // ============================
    // RESPONSE MAP
    // ============================

    private Map<String, Object> convertToMap(Lead lead) {

        Map<String, Object> map = new LinkedHashMap<>();

        map.put("id", lead.getId());
        map.put("leadName", lead.getLeadName());
        map.put("email", lead.getEmail());
        map.put("phone", lead.getPhone());
        map.put("company", lead.getCompany());
        map.put("requirementType", lead.getRequirementType());
        map.put("productServiceName", lead.getProductServiceName());
        map.put("requirements", lead.getRequirements());
        map.put("quantity", lead.getQuantity());
        map.put("estimatedBudget", lead.getEstimatedBudget());
        map.put("expectedPurchaseDate", lead.getExpectedPurchaseDate());
        map.put("status", lead.getStatus());
        map.put("originType", lead.getOriginType());

        User salesperson = lead.getSalesperson();

        map.put(
                "salespersonId",
                salesperson != null ? salesperson.getId() : null
        );

        map.put(
                "salespersonName",
                salesperson != null ? salesperson.getName() : null
        );

        return map;
    }
}
