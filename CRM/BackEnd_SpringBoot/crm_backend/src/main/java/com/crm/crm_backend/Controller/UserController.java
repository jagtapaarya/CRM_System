
package com.crm.crm_backend.Controller;

import com.crm.crm_backend.Entity.User;
import com.crm.crm_backend.Service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Customer Registration
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> data) {

        try {
            User user = userService.registerCustomer(
                    data.get("name"),
                    data.get("email"),
                    data.get("password")
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Registration successful!",
                    "name", user.getName(),
                    "email", user.getEmail(),
                    "role", user.getRole().name()
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }

    // Lead Registration
    @PostMapping("/register-lead")
    public ResponseEntity<?> registerLead(@RequestBody Map<String, String> data) {

        try {
            User user = userService.registerLead(
                    data.get("name"),
                    data.get("email"),
                    data.get("password")
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Lead registration successful!",
                    "name", user.getName(),
                    "email", user.getEmail(),
                    "role", user.getRole().name()
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }
    // Admin Registration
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

            return ResponseEntity.ok(Map.of(
                    "message", "Admin registration successful! Please login.",
                    "name", user.getName(),
                    "email", user.getEmail(),
                    "role", user.getRole().name()
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }
    // User Login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> data) {

        try {
            User user = userService.login(
                    data.get("email"),
                    data.get("password")
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Login successful!",
                    "name", user.getName(),
                    "email", user.getEmail(),
                    "role", user.getRole().name()
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }
}
