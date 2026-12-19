
package com.crm.crm_backend.Service;

import com.crm.crm_backend.Entity.User;
import com.crm.crm_backend.Entity.Role;
import com.crm.crm_backend.Entity.Contact;
import com.crm.crm_backend.Entity.AppSetting;

import com.crm.crm_backend.Repository.UserRepository;
import com.crm.crm_backend.Repository.ContactRepository;
import com.crm.crm_backend.Repository.AppSettingRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;

import java.time.LocalDateTime;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ContactRepository contactRepository;
    private final AppSettingRepository appSettingRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${crm.admin.registration-code}")
    private String adminRegistrationCode;

    @Value("${crm.sales.registration-code:SET_A_PRIVATE_SALES_CODE}")
    private String defaultSalesRegistrationCode;

    private static final String SALES_CODE_KEY =
            "sales.registration.code";

    public UserService(
            UserRepository userRepository,
            ContactRepository contactRepository,
            AppSettingRepository appSettingRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.contactRepository = contactRepository;
        this.appSettingRepository = appSettingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // CUSTOMER REGISTRATION
    @Transactional
    public User registerCustomer(
            String name, String email, String password, String phone) {

        validateRegistration(name, email, password);

        String cleanedEmail = email.trim();

        User user = new User();
        user.setName(name.trim());
        user.setEmail(cleanedEmail);
        user.setPassword(passwordEncoder.encode(password));
        user.setPhone(phone);
        user.setRole(Role.CUSTOMER);

        User savedUser = userRepository.save(user);

        // Preserve Contact record required by Support Tickets.
        Contact contact = contactRepository.findByEmail(cleanedEmail)
                .orElseGet(Contact::new);

        contact.setCustomerName(name.trim());
        contact.setEmail(cleanedEmail);
        contact.setPhone(phone == null ? "" : phone);
        contact.setCompany("");
        contact.setCategory("NEW");
        contact.setActivityStatus("ACTIVE");
        contact.setActivityStatusManuallySet(false);
        contact.setLastActivityAt(LocalDateTime.now());

        contactRepository.save(contact);

        return savedUser;
    }

    // BACKWARD-COMPATIBLE CUSTOMER REGISTRATION
    @Transactional
    public User registerCustomer(
            String name, String email, String password) {

        return registerCustomer(name, email, password, null);
    }

    // LEAD REGISTRATION
    @Transactional
    public User registerLead(
            String name, String email, String password, String phone) {

        validateRegistration(name, email, password);

        User user = new User();
        user.setName(name.trim());
        user.setEmail(email.trim());
        user.setPassword(passwordEncoder.encode(password));
        user.setPhone(phone);
        user.setRole(Role.LEAD);

        return userRepository.save(user);
    }

    // BACKWARD-COMPATIBLE LEAD REGISTRATION
    @Transactional
    public User registerLead(
            String name, String email, String password) {

        return registerLead(name, email, password, null);
    }

    // ADMIN REGISTRATION
    @Transactional
    public User registerAdmin(
            String name,
            String email,
            String password,
            String ownerCode) {

        if (ownerCode == null ||
                adminRegistrationCode == null ||
                !adminRegistrationCode.equals(ownerCode.trim())) {

            throw new RuntimeException(
                    "Invalid owner registration code!");
        }

        validateRegistration(name, email, password);

        User admin = new User();
        admin.setName(name.trim());
        admin.setEmail(email.trim());
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);

        return userRepository.save(admin);
    }

    // SALESPERSON REGISTRATION
    @Transactional
    public User registerSalesperson(
            String name,
            String email,
            String password,
            String phone,
            String registrationCode) {

        String activeCode = getSalesRegistrationCode();

        if (registrationCode == null ||
                registrationCode.isBlank() ||
                !activeCode.equals(registrationCode.trim())) {

            throw new RuntimeException(
                    "Invalid salesperson registration code!");
        }

        validateRegistration(name, email, password);

        User salesperson = new User();
        salesperson.setName(name.trim());
        salesperson.setEmail(email.trim());
        salesperson.setPassword(passwordEncoder.encode(password));
        salesperson.setPhone(phone);
        salesperson.setRole(Role.SALES);

        return userRepository.save(salesperson);
    }

    // GET CURRENT SALESPERSON REGISTRATION CODE
    @Transactional
    public String getSalesRegistrationCode() {

        return appSettingRepository.findById(SALES_CODE_KEY)
                .map(AppSetting::getValue)
                .orElseGet(() -> {

                    String initialCode =
                            defaultSalesRegistrationCode.trim();

                    appSettingRepository.save(
                            new AppSetting(SALES_CODE_KEY, initialCode));

                    return initialCode;
                });
    }

    // ADMIN CHANGES THE SHARED SALESPERSON CODE
    @Transactional
    public String updateSalesRegistrationCode(
            String adminEmail, String newCode) {

        if (adminEmail == null || adminEmail.isBlank()) {
            throw new RuntimeException("Admin email is required!");
        }

        User admin = userRepository.findByEmail(adminEmail.trim())
                .orElseThrow(() ->
                        new RuntimeException("Admin account not found!"));

        if (admin.getRole() != Role.ADMIN) {
            throw new RuntimeException(
                    "Only an Admin can change the salesperson code!");
        }

        if (newCode == null || newCode.isBlank()) {
            throw new RuntimeException(
                    "Please enter a valid registration code!");
        }

        String cleanedCode = newCode.trim();

        if (cleanedCode.length() < 6) {
            throw new RuntimeException(
                    "Registration code must contain at least 6 characters!");
        }

        appSettingRepository.save(
                new AppSetting(SALES_CODE_KEY, cleanedCode));

        return cleanedCode;
    }

    // LOGIN
    public User login(String email, String password) {

        if (email == null || email.isBlank() ||
                password == null || password.isBlank()) {
            throw new RuntimeException("Email and password are required!");
        }

        User user = userRepository.findByEmail(email.trim())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        boolean matched = passwordEncoder.matches(
                password,
                user.getPassword()
        );

        if (!matched) {
            throw new RuntimeException("Invalid password");
        }
        System.out.println("LOGIN EMAIL: " + user.getEmail());
        System.out.println("LOGIN ROLE: " + user.getRole());
        System.out.println("PASSWORD MATCH: " +
                passwordEncoder.matches(password, user.getPassword()));
        return user;
    }


    // COMMON VALIDATION
    private void validateRegistration(
            String name, String email, String password) {

        if (name == null || name.isBlank()) {
            throw new RuntimeException("Name is required!");
        }

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required!");
        }

        if (password == null || password.isBlank()) {
            throw new RuntimeException("Password is required!");
        }

        if (userRepository.existsByEmail(email.trim())) {
            throw new RuntimeException("Email is already registered!");
        }
    }

    // PROFILE LOOKUP
    public User getUserByEmail(String email) {

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required!");
        }

        return userRepository.findByEmail(email.trim())
                .orElseThrow(() ->
                        new RuntimeException("User not found!"));
    }

    // PROFILE UPDATE
    @Transactional
    public User updateProfile(
            String email, String name, String phone) {

        User user = getUserByEmail(email);

        if (name != null && !name.isBlank()) {
            user.setName(name.trim());
        }

        user.setPhone(phone);

        User savedUser = userRepository.save(user);

        // Keep customer's Contact record synchronized.
        if (user.getRole() == Role.CUSTOMER) {

            contactRepository.findByEmail(email.trim())
                    .ifPresent(contact -> {
                        contact.setCustomerName(savedUser.getName());
                        contact.setPhone(phone);
                        contactRepository.save(contact);
                    });
        }

        return savedUser;
    }
}
