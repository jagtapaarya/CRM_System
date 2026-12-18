
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.User;
import com.crm.crm_backend.Service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.LinkedHashMap;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // CUSTOMER REGISTRATION
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody Map<String, String> data) {
        try {
            User user = userService.registerCustomer(
                    data.get("name"),
                    data.get("email"),
                    data.get("password"),
                    data.get("phone")
            );

            return ResponseEntity.ok(
                    userResponse("Registration successful!", user));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // LEAD REGISTRATION
    @PostMapping("/register-lead")
    public ResponseEntity<?> registerLead(
            @RequestBody Map<String, String> data) {
        try {
            User user = userService.registerLead(
                    data.get("name"),
                    data.get("email"),
                    data.get("password"),
                    data.get("phone")
            );

            return ResponseEntity.ok(
                    userResponse("Lead registration successful!", user));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ADMIN REGISTRATION
    @PostMapping("/register-admin")
    public ResponseEntity<?> registerAdmin(
            @RequestBody Map<String, String> data) {
        try {
            User user = userService.registerAdmin(
                    data.get("name"),
                    data.get("email"),
                    data.get("password"),
                    data.get("ownerCode")
            );

            return ResponseEntity.ok(
                    userResponse(
                            "Admin registration successful! Please login.",
                            user));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // SALESPERSON REGISTRATION
    @PostMapping("/register-salesperson")
    public ResponseEntity<?> registerSalesperson(
            @RequestBody Map<String, String> data) {
        try {
            User user = userService.registerSalesperson(
                    data.get("name"),
                    data.get("email"),
                    data.get("password"),
                    data.get("phone"),
                    data.get("registrationCode")
            );

            return ResponseEntity.ok(
                    userResponse(
                            "Salesperson registration successful! Please login.",
                            user));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ADMIN: GET CURRENT SALESPERSON REGISTRATION CODE
    @GetMapping("/admin/sales-registration-code")
    public ResponseEntity<?> getSalesRegistrationCode(
            @RequestParam String adminEmail) {
        try {
            User admin = userService.getUserByEmail(adminEmail);

            if (admin.getRole().name().equals("ADMIN")) {
                return ResponseEntity.ok(
                        Map.of("registrationCode",
                                userService.getSalesRegistrationCode()));
            }

            return ResponseEntity.status(403)
                    .body(Map.of("message", "Admin access required!"));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ADMIN: CHANGE SALESPERSON REGISTRATION CODE
    @PutMapping("/admin/sales-registration-code")
    public ResponseEntity<?> updateSalesRegistrationCode(
            @RequestBody Map<String, String> data) {
        try {
            String updatedCode =
                    userService.updateSalesRegistrationCode(
                            data.get("adminEmail"),
                            data.get("registrationCode")
                    );

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Salesperson registration code updated successfully!",
                            "registrationCode", updatedCode
                    ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> data) {
        try {
            User user = userService.login(
                    data.get("email"),
                    data.get("password")
            );

            return ResponseEntity.ok(
                    userResponse("Login successful!", user));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // GET PROFILE
    @GetMapping("/profile/{email}")
    public ResponseEntity<?> getProfile(
            @PathVariable String email) {
        try {
            User user = userService.getUserByEmail(email);
            return ResponseEntity.ok(profileResponse(user));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // UPDATE PROFILE
    @PutMapping("/profile/{email}")
    public ResponseEntity<?> updateProfile(
            @PathVariable String email,
            @RequestBody Map<String, String> data) {
        try {
            User user = userService.updateProfile(
                    email,
                    data.get("name"),
                    data.get("phone")
            );

            return ResponseEntity.ok(profileResponse(user));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    private Map<String, Object> userResponse(
            String message, User user) {

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", message);
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("role", user.getRole().name());

        return response;
    }

    private Map<String, Object> profileResponse(User user) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("role", user.getRole().name());

        return response;
    }
}
