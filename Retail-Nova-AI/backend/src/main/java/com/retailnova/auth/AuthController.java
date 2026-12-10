package com.retailnova.auth;

import com.retailnova.security.JwtService;
import com.retailnova.user.*;
import jakarta.validation.constraints.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository; this.passwordEncoder = passwordEncoder; this.jwtService = jwtService;
    }

    public record RegisterRequest(@Email @NotBlank String email, @NotBlank String fullName, @Size(min=8) String password, Role role) {}
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
    public record AuthResponse(String token, Long id, String email, String fullName, String role) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody @jakarta.validation.Valid RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) return ResponseEntity.badRequest().body(Map.of("message","Email already registered"));
        Role role = req.role() == null ? Role.MANAGER : req.role();
        // first user becomes ADMIN for bootstrap convenience
        if (userRepository.count() == 0) role = Role.ADMIN;
        User user = User.builder().email(req.email().toLowerCase()).fullName(req.fullName())
                .passwordHash(passwordEncoder.encode(req.password())).role(role).active(true).build();
        userRepository.save(user);
        String token = jwtService.generate(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(new AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole().name()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody @jakarta.validation.Valid LoginRequest req) {
        var user = userRepository.findByEmail(req.email().toLowerCase()).orElse(null);
        if (user == null || !passwordEncoder.matches(req.password(), user.getPasswordHash()))
            return ResponseEntity.status(401).body(Map.of("message","Invalid credentials"));
        if (!user.isActive()) return ResponseEntity.status(403).body(Map.of("message","Account disabled"));
        String token = jwtService.generate(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(new AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole().name()));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).body(Map.of("message","Unauthorized"));
        var user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) return ResponseEntity.status(401).body(Map.of("message","Unauthorized"));
        return ResponseEntity.ok(Map.of("id", user.getId(), "email", user.getEmail(), "fullName", user.getFullName(), "role", user.getRole().name()));
    }
}
