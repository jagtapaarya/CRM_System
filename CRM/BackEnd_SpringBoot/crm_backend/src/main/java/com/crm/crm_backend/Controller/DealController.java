
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.Deal;
import com.crm.crm_backend.Entity.Contact;
import com.crm.crm_backend.Entity.User;

import com.crm.crm_backend.Repository.DealRepository;
import com.crm.crm_backend.Repository.ContactRepository;
import com.crm.crm_backend.Repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.util.*;

@RestController
@RequestMapping("/api/deals")
@CrossOrigin(origins = "http://localhost:4200")
public class DealController {

    private final DealRepository dealRepository;
    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public DealController(
            DealRepository dealRepository,
            ContactRepository contactRepository,
            UserRepository userRepository) {

        this.dealRepository = dealRepository;
        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
    }

    // GET ALL DEALS
    @GetMapping
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllDeals() {

        List<Map<String, Object>> result = new ArrayList<>();

        for (Deal deal : dealRepository.findAll()) {
            result.add(convertToMap(deal));
        }

        return result;
    }

    // ADD DEAL
    @PostMapping
    @Transactional
    public ResponseEntity<?> addDeal(@RequestBody Map<String, Object> data) {

        try {
            Deal deal = new Deal();

            setDealFields(deal, data);

            Deal savedDeal = dealRepository.save(deal);

            return ResponseEntity.ok(convertToMap(savedDeal));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Unable to add deal: " + e.getMessage()));
        }
    }

    // UPDATE DEAL
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<?> updateDeal(
            @PathVariable Long id,
            @RequestBody Map<String, Object> data) {

        Optional<Deal> optionalDeal = dealRepository.findById(id);

        if (optionalDeal.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {
            Deal deal = optionalDeal.get();

            setDealFields(deal, data);

            Deal updatedDeal = dealRepository.save(deal);

            return ResponseEntity.ok(convertToMap(updatedDeal));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Unable to update deal: " + e.getMessage()));
        }
    }

    // DELETE DEAL
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDeal(@PathVariable Long id) {

        if (!dealRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        dealRepository.deleteById(id);

        return ResponseEntity.ok(
                Map.of("message", "Deal deleted successfully")
        );
    }

    // DEAL DASHBOARD SUMMARY
    @GetMapping("/summary")
    @Transactional(readOnly = true)
    public Map<String, Object> getSummary() {

        List<Deal> deals = dealRepository.findAll();

        BigDecimal totalRevenue = BigDecimal.ZERO;
        long wonDeals = 0;
        long openDeals = 0;
        long lostDeals = 0;

        Map<Month, BigDecimal> monthlyTotals = new EnumMap<>(Month.class);

        for (Month month : Month.values()) {
            monthlyTotals.put(month, BigDecimal.ZERO);
        }

        for (Deal deal : deals) {

            String status = deal.getStatus() == null
                    ? ""
                    : deal.getStatus().toUpperCase();

            if ("WON".equals(status)) {

                BigDecimal amount = deal.getAmount() == null
                        ? BigDecimal.ZERO
                        : deal.getAmount();

                totalRevenue = totalRevenue.add(amount);
                wonDeals++;

                if (deal.getClosingDate() != null &&
                        deal.getClosingDate().getYear() == LocalDate.now().getYear()) {

                    Month month = deal.getClosingDate().getMonth();

                    monthlyTotals.put(
                            month,
                            monthlyTotals.get(month).add(amount)
                    );
                }

            } else if ("OPEN".equals(status)) {
                openDeals++;

            } else if ("LOST".equals(status)) {
                lostDeals++;
            }
        }

        List<Map<String, Object>> monthlyRevenue = new ArrayList<>();

        for (Month month : Month.values()) {

            Map<String, Object> monthData = new LinkedHashMap<>();

            monthData.put("month", month.name());
            monthData.put("revenue", monthlyTotals.get(month));

            monthlyRevenue.add(monthData);
        }

        Map<String, Object> summary = new LinkedHashMap<>();

        summary.put("totalRevenue", totalRevenue);
        summary.put("totalDeals", deals.size());
        summary.put("wonDeals", wonDeals);
        summary.put("openDeals", openDeals);
        summary.put("lostDeals", lostDeals);
        summary.put("monthlyRevenue", monthlyRevenue);

        return summary;
    }

    // SET DEAL DETAILS
    private void setDealFields(Deal deal, Map<String, Object> data) {

        Long contactId = Long.valueOf(data.get("contactId").toString());

        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        deal.setContact(contact);

        deal.setAmount(new BigDecimal(data.get("amount").toString()));

        String status = data.get("status").toString().toUpperCase();

        if (!Arrays.asList("OPEN", "WON", "LOST").contains(status)) {
            throw new RuntimeException("Invalid deal status");
        }

        deal.setStatus(status);

        Object closingDate = data.get("closingDate");

        deal.setClosingDate(
                closingDate == null || closingDate.toString().isBlank()
                        ? null
                        : LocalDate.parse(closingDate.toString())
        );

        Object salespersonId = data.get("salespersonId");

        if (salespersonId == null || salespersonId.toString().isBlank()) {
            deal.setSalesperson(null);
        } else {
            User salesperson = userRepository.findById(
                    Long.valueOf(salespersonId.toString())
            ).orElseThrow(() -> new RuntimeException("Salesperson not found"));

            deal.setSalesperson(salesperson);
        }
    }

    // CONVERT DEAL TO RESPONSE
    private Map<String, Object> convertToMap(Deal deal) {

        Map<String, Object> map = new LinkedHashMap<>();

        map.put("id", deal.getId());
        map.put("contactId", deal.getContact().getId());
        map.put("customerName", deal.getContact().getCustomerName());
        map.put("email", deal.getContact().getEmail());
        map.put("amount", deal.getAmount());
        map.put("status", deal.getStatus());
        map.put("closingDate", deal.getClosingDate());

        if (deal.getSalesperson() != null) {
            map.put("salespersonId", deal.getSalesperson().getId());
            map.put("salespersonName", deal.getSalesperson().getName());
        } else {
            map.put("salespersonId", null);
            map.put("salespersonName", "Unassigned");
        }

        return map;
    }
}
