
package com.crm.crm_backend.Service;

import com.crm.crm_backend.Entity.User;
import com.crm.crm_backend.Entity.Role;
import com.crm.crm_backend.Entity.Lead;
import com.crm.crm_backend.Entity.Contact;

import com.crm.crm_backend.Repository.UserRepository;
import com.crm.crm_backend.Repository.LeadRepository;
import com.crm.crm_backend.Repository.ContactRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final ContactRepository contactRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${crm.admin.registration-code}")
    private String adminRegistrationCode;

    public UserService(
            UserRepository userRepository,
            LeadRepository leadRepository,
            ContactRepository contactRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.leadRepository = leadRepository;
        this.contactRepository = contactRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Customer Registration
    @Transactional
    public User registerCustomer(String name, String email, String password) {

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already registered!");
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(Role.CUSTOMER);

        User savedUser = userRepository.save(user);

        Contact contact = new Contact();
        contact.setCustomerName(name);
        contact.setEmail(email);
        contact.setPhone("");
        contact.setCompany("");
        contact.setCategory("NEW");
        contact.setActivityStatus("ACTIVE");
        contact.setActivityStatusManuallySet(false);
        contact.setLastActivityAt(LocalDateTime.now());

        contactRepository.save(contact);

        return savedUser;
    }

    // Basic Lead Registration
    @Transactional
    public User registerLead(
            String name,
            String email,
            String password) {

        return registerLead(
                name, email, password,
                null, null, null, null,
                null, null, null, null
        );
    }

    // Lead Registration with complete enquiry details
    @Transactional
    public User registerLead(
            String name,
            String email,
            String password,
            String phone,
            String company,
            String requirementType,
            String productServiceName,
            String requirements,
            Integer quantity,
            Double estimatedBudget,
            LocalDate expectedPurchaseDate) {

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already registered!");
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(Role.LEAD);

        User savedUser = userRepository.save(user);

        Lead lead = new Lead();
        lead.setLeadName(name);
        lead.setEmail(email);
        lead.setPhone(phone);
        lead.setCompany(company);
        lead.setRequirementType(requirementType);
        lead.setProductServiceName(productServiceName);
        lead.setRequirements(requirements);
        lead.setQuantity(quantity);
        lead.setEstimatedBudget(estimatedBudget);
        lead.setExpectedPurchaseDate(expectedPurchaseDate);
        lead.setStatus("NEW");

        leadRepository.save(lead);

        return savedUser;
    }

    // Admin Registration
    public User registerAdmin(
            String name,
            String email,
            String password,
            String ownerCode) {

        if (ownerCode == null ||
                adminRegistrationCode == null ||
                !adminRegistrationCode.equals(ownerCode)) {

            throw new RuntimeException(
                    "Invalid owner registration code!"
            );
        }

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already registered!");
        }

        User admin = new User();
        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);

        return userRepository.save(admin);
    }

    // Login Verification
    public User login(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found!")
                );

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password!");
        }

        return user;
    }
}
