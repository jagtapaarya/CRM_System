
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.Contact;
import com.crm.crm_backend.Entity.Lead;
import com.crm.crm_backend.Entity.User;
import com.crm.crm_backend.Entity.Role;

import com.crm.crm_backend.Repository.ContactRepository;
import com.crm.crm_backend.Repository.LeadRepository;
import com.crm.crm_backend.Repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/contacts")
@CrossOrigin(origins = "http://localhost:4200")
public class ContactController {

    private final ContactRepository contactRepository;
    private final LeadRepository leadRepository;
    private final UserRepository userRepository;

    public ContactController(
            ContactRepository contactRepository,
            LeadRepository leadRepository,
            UserRepository userRepository) {

        this.contactRepository = contactRepository;
        this.leadRepository = leadRepository;
        this.userRepository = userRepository;
    }

    // Get all customers
    @GetMapping
    @Transactional
    public List<Map<String, Object>> getAllContacts() {

        List<Map<String, Object>> result = new ArrayList<>();

        List<Contact> contacts = contactRepository.findAll();

        for (Contact contact : contacts) {

            contact.updateActivityStatusAutomatically();

            Map<String, Object> data = new LinkedHashMap<>();

            data.put("id", contact.getId());
            data.put("customerName", contact.getCustomerName());
            data.put("email", contact.getEmail());
            data.put("phone", contact.getPhone());
            data.put("company", contact.getCompany());
            data.put("category", contact.getCategory());
            data.put("activityStatus", contact.getActivityStatus());
            data.put("activityStatusManuallySet",
                    contact.isActivityStatusManuallySet());
            data.put("lastActivityAt", contact.getLastActivityAt());
            data.put("source", "CONTACT");

            // Enquiry information
            data.put("requirementType", contact.getRequirementType());
            data.put("productServiceName", contact.getProductServiceName());
            data.put("requirements", contact.getRequirements());
            data.put("quantity", contact.getQuantity());
            data.put("estimatedBudget", contact.getEstimatedBudget());
            data.put("expectedPurchaseDate", contact.getExpectedPurchaseDate());

            result.add(data);
        }

        contactRepository.saveAll(contacts);

        return result;
    }

    // Add customer
    @PostMapping
    public ResponseEntity<?> addContact(
            @RequestBody Map<String, Object> data) {

        Contact contact = new Contact();

        contact.setCustomerName((String) data.get("customerName"));
        contact.setEmail((String) data.get("email"));
        contact.setPhone((String) data.get("phone"));
        contact.setCompany((String) data.get("company"));

        contact.setCategory(data.get("category") != null
                ? data.get("category").toString() : "NEW");

        contact.setActivityStatus("ACTIVE");
        contact.setActivityStatusManuallySet(false);
        contact.setLastActivityAt(LocalDateTime.now());

        Contact saved = contactRepository.save(contact);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Customer added successfully!",
                        "id", saved.getId()
                )
        );
    }

    // Update customer
    @PutMapping("/{id}")
    public ResponseEntity<?> updateContact(
            @PathVariable Long id,
            @RequestBody Map<String, Object> data) {

        Contact contact = contactRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found!")
                );

        if (data.containsKey("customerName"))
            contact.setCustomerName((String) data.get("customerName"));

        if (data.containsKey("email"))
            contact.setEmail((String) data.get("email"));

        if (data.containsKey("phone"))
            contact.setPhone((String) data.get("phone"));

        if (data.containsKey("company"))
            contact.setCompany((String) data.get("company"));

        if (data.get("category") != null)
            contact.setCategory(data.get("category").toString());

        if (data.get("activityStatus") != null) {
            contact.setActivityStatus(data.get("activityStatus").toString());
            contact.setActivityStatusManuallySet(true);
        }

        contactRepository.save(contact);

        return ResponseEntity.ok(
                Map.of("message", "Customer updated successfully!")
        );
    }

    // Convert qualified lead into customer
    @PostMapping("/convert-lead/{leadId}")
    @Transactional
    public ResponseEntity<?> convertLeadToCustomer(
            @PathVariable Long leadId) {

        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() ->
                        new RuntimeException("Lead not found!")
                );

        if ("CONVERTED".equalsIgnoreCase(lead.getStatus())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "This lead is already converted!")
            );
        }

        if (!"QUALIFIED".equalsIgnoreCase(lead.getStatus())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Only qualified leads can be converted!")
            );
        }

        if (lead.getEmail() != null && !lead.getEmail().isBlank()
                && contactRepository.existsByEmail(lead.getEmail())) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Customer with this email already exists!")
            );
        }

        // Find the existing lead login account
        Optional<User> optionalUser =
                userRepository.findByEmail(lead.getEmail());

        if (optionalUser.isPresent()) {

            User user = optionalUser.get();

            if (user.getRole() != Role.LEAD) {
                return ResponseEntity.badRequest().body(
                        Map.of("message",
                                "This email is not registered as a lead account!")
                );
            }

            // Preserve password and other account details
            user.setRole(Role.CUSTOMER);
            userRepository.save(user);
        }

        // Create customer contact
        Contact contact = new Contact();

        contact.setCustomerName(lead.getLeadName());
        contact.setEmail(lead.getEmail());
        contact.setPhone(lead.getPhone());
        contact.setCompany(lead.getCompany());

        contact.setRequirementType(lead.getRequirementType());
        contact.setProductServiceName(lead.getProductServiceName());
        contact.setRequirements(lead.getRequirements());
        contact.setQuantity(lead.getQuantity());
        contact.setEstimatedBudget(lead.getEstimatedBudget());
        contact.setExpectedPurchaseDate(lead.getExpectedPurchaseDate());

        contact.setCategory("NEW");
        contact.setActivityStatus("ACTIVE");
        contact.setActivityStatusManuallySet(false);
        contact.setLastActivityAt(LocalDateTime.now());
        contact.setSalesperson(lead.getSalesperson());

        Contact savedContact = contactRepository.save(contact);

        // Preserve original lead record
        lead.setStatus("CONVERTED");
        leadRepository.save(lead);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Lead converted successfully!");
        response.put("customerId", savedContact.getId());
        response.put("leadId", lead.getId());

        return ResponseEntity.ok(response);
    }

    // Delete customer
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteContact(@PathVariable Long id) {

        if (!contactRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        contactRepository.deleteById(id);

        return ResponseEntity.ok(
                Map.of("message", "Customer deleted successfully!")
        );
    }
}
