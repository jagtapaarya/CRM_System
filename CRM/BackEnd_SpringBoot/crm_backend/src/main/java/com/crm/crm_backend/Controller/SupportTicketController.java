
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

    @GetMapping
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllTickets() {
        return supportRepository.findAll()
                .stream()
                .map(this::convertToMap)
                .collect(Collectors.toList());
    }

    @PostMapping
    public ResponseEntity<?> addTicket(@RequestBody Map<String, Object> data) {
        try {
            SupportTicket ticket = new SupportTicket();
            updateTicket(ticket, data);

            return ResponseEntity.ok(
                    convertToMap(supportRepository.save(ticket)));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTicket(
            @PathVariable Long id,
            @RequestBody Map<String, Object> data) {
        try {
            Optional<SupportTicket> optional =
                    supportRepository.findById(id);

            if (optional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            SupportTicket ticket = optional.get();
            updateTicket(ticket, data);

            return ResponseEntity.ok(
                    convertToMap(supportRepository.save(ticket)));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTicket(@PathVariable Long id) {
        if (!supportRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        supportRepository.deleteById(id);
        return ResponseEntity.ok("Support ticket deleted successfully");
    }

    @GetMapping("/summary")
    public Map<String, Long> getSummary() {
        List<SupportTicket> tickets = supportRepository.findAll();

        Map<String, Long> summary = new HashMap<>();

        summary.put("totalTickets", (long) tickets.size());
        summary.put("openTickets", countByStatus(tickets, "OPEN"));
        summary.put("inProgressTickets", countByStatus(tickets, "IN_PROGRESS"));
        summary.put("resolvedTickets", countByStatus(tickets, "RESOLVED"));

        return summary;
    }

    private long countByStatus(
            List<SupportTicket> tickets, String status) {
        return tickets.stream()
                .filter(t -> status.equalsIgnoreCase(t.getStatus()))
                .count();
    }

    private void updateTicket(
            SupportTicket ticket,
            Map<String, Object> data) {

        Object customerId = data.get("customerId");

        if (customerId != null) {
            Long id = Long.valueOf(customerId.toString());

            Contact customer = contactRepository.findById(id)
                    .orElseThrow(() ->
                            new RuntimeException("Customer not found"));

            ticket.setCustomer(customer);
        }

        if (data.containsKey("subject")) {
            ticket.setSubject(String.valueOf(data.get("subject")));
        }

        if (data.containsKey("description")) {
            ticket.setDescription(String.valueOf(data.get("description")));
        }

        if (data.containsKey("priority")) {
            String priority = String.valueOf(data.get("priority"))
                    .toUpperCase();

            if (!List.of("LOW", "MEDIUM", "HIGH").contains(priority)) {
                throw new RuntimeException("Invalid priority");
            }

            ticket.setPriority(priority);
        }

        if (data.containsKey("status")) {
            String status = String.valueOf(data.get("status"))
                    .toUpperCase();

            if (!List.of("OPEN", "IN_PROGRESS", "RESOLVED").contains(status)) {
                throw new RuntimeException("Invalid status");
            }

            ticket.setStatus(status);
        }
    }

    private Map<String, Object> convertToMap(SupportTicket ticket) {
        Map<String, Object> map = new HashMap<>();

        map.put("id", ticket.getId());
        map.put("customerId", ticket.getCustomer().getId());
        map.put("customerName", ticket.getCustomer().getCustomerName());
        map.put("email", ticket.getCustomer().getEmail());
        map.put("subject", ticket.getSubject());
        map.put("description", ticket.getDescription());
        map.put("priority", ticket.getPriority());
        map.put("status", ticket.getStatus());
        map.put("createdAt", ticket.getCreatedAt());

        return map;
    }
}
