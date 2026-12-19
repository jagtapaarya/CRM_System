
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.User;
import com.crm.crm_backend.Service.UserService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.web.context.SecurityContextRepository;

import java.util.Map;
import java.util.LinkedHashMap;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(
        origins = "http://localhost:4200",
        allowCredentials = "true"
)
public class UserController {

    private final UserService userService;
    private final SecurityContextRepository securityContextRepository;

    public UserController(
            UserService userService,
            SecurityContextRepository securityContextRepository) {

        this.userService = userService;
        this.securityContextRepository = securityContextRepository;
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
                            user
                    ));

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
                            user
                    ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ADMIN: GET SALESPERSON REGISTRATION CODE
    @GetMapping("/admin/sales-registration-code")
    public ResponseEntity<?> getSalesRegistrationCode(
            @RequestParam String adminEmail) {

        try {
            User admin = userService.getUserByEmail(adminEmail);

            if (admin.getRole().name().equals("ADMIN")) {

                return ResponseEntity.ok(
                        Map.of(
                                "registrationCode",
                                userService.getSalesRegistrationCode()
                        ));
            }

            return ResponseEntity.status(403)
                    .body(Map.of(
                            "message",
                            "Admin access required!"
                    ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ADMIN: UPDATE SALESPERSON REGISTRATION CODE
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
                            "message",
                            "Salesperson registration code updated successfully!",
                            "registrationCode",
                            updatedCode
                    ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> data,
            HttpServletRequest request,
            HttpServletResponse response) {

        try {

            User user = userService.login(
                    data.get("email"),
                    data.get("password")
            );

            // Create HTTP session
            request.getSession(true);

            // Create authentication
            Authentication authentication =
                    new UsernamePasswordAuthenticationToken(
                            user.getEmail(),
                            null,
                            List.of(
                                    new SimpleGrantedAuthority(
                                            "ROLE_" + user.getRole().name()
                                    )
                            )
                    );

            // Create security context
            SecurityContext context =
                    SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);

            SecurityContextHolder.setContext(context);

            // Save authentication in HTTP session
            securityContextRepository.saveContext(
                    context,
                    request,
                    response
            );

            // DEBUG INFORMATION
            System.out.println("========== LOGIN SESSION DEBUG ==========");
            System.out.println("Login email: " + user.getEmail());
            System.out.println("Login ID: " + user.getId());
            System.out.println("Login role: " + user.getRole());
            System.out.println("Session ID: " + request.getSession().getId());
            System.out.println("Authentication: " +
                    SecurityContextHolder.getContext().getAuthentication());
            System.out.println("==========================================");

            return ResponseEntity.ok(
                    userResponse("Login successful!", user)
            );

        } catch (RuntimeException e) {

            e.printStackTrace();

            return ResponseEntity.status(401)
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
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

    // USER RESPONSE
    private Map<String, Object> userResponse(
            String message,
            User user) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", message);
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("role", user.getRole().name());

        return response;
    }

    // PROFILE RESPONSE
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
