
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.SupportTicket;
import com.crm.crm_backend.Entity.Contact;
import com.crm.crm_backend.Repository.SupportTicketRepository;
import com.crm.crm_backend.Repository.ContactRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/support")
@CrossOrigin(origins = "http://localhost:4200")
public class SupportTicketController {

    private final SupportTicketRepository supportRepository;
    private final ContactRepository contactRepository;

    public SupportTicketController(
            SupportTicketRepository supportRepository,
            ContactRepository contactRepository) {
        this.supportRepository = supportRepository;
        this.contactRepository = contactRepository;
    }

    // ADMIN: VIEW ALL TICKETS
    @GetMapping
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllTickets() {
        return supportRepository.findAll()
                .stream()
                .map(this::convertToMap)
                .collect(Collectors.toList());
    }

    // CUSTOMER: VIEW OWN TICKETS
    @GetMapping("/customer/{email}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getCustomerTickets(
            @PathVariable String email) {

        List<Map<String, Object>> tickets =
                supportRepository.findByCustomer_Email(email)
                        .stream()
                        .map(this::convertToMap)
                        .collect(Collectors.toList());

        return ResponseEntity.ok(tickets);
    }

    // CUSTOMER: SUBMIT TICKET
    @PostMapping("/customer")
    public ResponseEntity<?> addCustomerTicket(
            @RequestBody Map<String, Object> data) {

        try {
            String email = String.valueOf(data.get("email"));

            if (email.isBlank() || "null".equals(email)) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Customer email is required"));
            }

            Contact customer = contactRepository.findByEmail(email)
                    .orElseThrow(() ->
                            new RuntimeException("Customer account not found"));

            SupportTicket ticket = new SupportTicket();
            ticket.setCustomer(customer);

            ticket.setSubject(String.valueOf(data.get("subject")));
            ticket.setDescription(String.valueOf(data.get("description")));

            String priority = data.get("priority") != null
                    ? String.valueOf(data.get("priority")).toUpperCase()
                    : "MEDIUM";

            if (!List.of("LOW", "MEDIUM", "HIGH").contains(priority)) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Invalid priority"));
            }

            ticket.setPriority(priority);
            ticket.setStatus("OPEN");

            SupportTicket saved = supportRepository.save(ticket);

            return ResponseEntity.ok(convertToMap(saved));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ADMIN: UPDATE TICKET
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<?> updateTicket(
            @PathVariable Long id,
            @RequestBody Map<String, Object> data) {

        Optional<SupportTicket> optional =
                supportRepository.findById(id);

        if (optional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        SupportTicket ticket = optional.get();

        if (data.containsKey("priority")) {
            String priority = String.valueOf(data.get("priority"))
                    .toUpperCase();

            if (!List.of("LOW", "MEDIUM", "HIGH").contains(priority)) {
                return ResponseEntity.badRequest()
                        .body("Invalid priority");
            }

            ticket.setPriority(priority);
        }

        if (data.containsKey("status")) {
            String status = String.valueOf(data.get("status"))
                    .toUpperCase();

            if (!List.of("OPEN", "IN_PROGRESS", "RESOLVED")
                    .contains(status)) {
                return ResponseEntity.badRequest()
                        .body("Invalid status");
            }

            ticket.setStatus(status);
        }

        return ResponseEntity.ok(
                convertToMap(supportRepository.save(ticket)));
    }

    // ADMIN: DELETE TICKET
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTicket(@PathVariable Long id) {

        if (!supportRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        supportRepository.deleteById(id);

        return ResponseEntity.ok(
                Map.of("message", "Support ticket deleted successfully"));
    }

    // ADMIN: SUPPORT SUMMARY
    @GetMapping("/summary")
    public Map<String, Long> getSummary() {

        List<SupportTicket> tickets = supportRepository.findAll();

        Map<String, Long> summary = new HashMap<>();

        summary.put("totalTickets", (long) tickets.size());
        summary.put("openTickets", countByStatus(tickets, "OPEN"));
        summary.put("inProgressTickets",
                countByStatus(tickets, "IN_PROGRESS"));
        summary.put("resolvedTickets",
                countByStatus(tickets, "RESOLVED"));

        return summary;
    }

    private long countByStatus(
            List<SupportTicket> tickets, String status) {

        return tickets.stream()
                .filter(t -> status.equalsIgnoreCase(t.getStatus()))
                .count();
    }

    // CONVERT TICKET TO RESPONSE
    private Map<String, Object> convertToMap(SupportTicket ticket) {

        Map<String, Object> map = new LinkedHashMap<>();

        map.put("id", ticket.getId());
        map.put("customerId", ticket.getCustomer().getId());
        map.put("customerName",
                ticket.getCustomer().getCustomerName());
        map.put("email", ticket.getCustomer().getEmail());
        map.put("subject", ticket.getSubject());
        map.put("description", ticket.getDescription());
        map.put("priority", ticket.getPriority());
        map.put("status", ticket.getStatus());
        map.put("createdAt", ticket.getCreatedAt());

        return map;
    }
}
