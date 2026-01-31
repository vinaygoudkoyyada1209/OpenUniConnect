package com.openuni.connect.controller;

import com.openuni.connect.dto.LoginRequest;
import com.openuni.connect.dto.RegisterRequest;
import com.openuni.connect.entity.AppUser;
import com.openuni.connect.entity.Student;
import com.openuni.connect.exception.ConflictException;
import com.openuni.connect.exception.ResourceNotFoundException;
import com.openuni.connect.repository.AppUserRepository;
import com.openuni.connect.repository.StudentRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AppUserRepository appUserRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AppUserRepository appUserRepository,
                          StudentRepository studentRepository,
                          PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ✅ PUBLIC: Always registers a STUDENT (never trusts role from client)
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> registerStudent(@Valid @RequestBody RegisterRequest request) {

        String email = normalizeEmail(request.getEmail());

        if (appUserRepository.existsByUsername(email)) {
            throw new ConflictException("User already exists with email: " + email);
        }

        AppUser user = new AppUser();
        user.setUsername(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("STUDENT"); // stored as STUDENT (SecurityConfig adds ROLE_)
        user.setEnabled(true);
        appUserRepository.save(user);

        // Student profile row (only for students)
        if (!studentRepository.existsByEmail(email)) {
            Student s = new Student();
            s.setEmail(email);
            s.setName(request.getName());
            studentRepository.save(s);
        }

        return Map.of(
                "message", "Student registered successfully",
                "email", email,
                "role", "STUDENT"
        );
    }

    // ✅ ADMIN-ONLY: Creates FACULTY user (SecurityConfig must protect this endpoint)
    @PostMapping("/register/faculty")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> registerFaculty(@Valid @RequestBody RegisterRequest request) {

        String email = normalizeEmail(request.getEmail());

        if (appUserRepository.existsByUsername(email)) {
            throw new ConflictException("User already exists with email: " + email);
        }

        AppUser user = new AppUser();
        user.setUsername(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("FACULTY");
        user.setEnabled(true);
        appUserRepository.save(user);

        // NOTE:
        // We do NOT create a Student row for faculty.
        // If you later want a Faculty table/profile, we can add Faculty entity + repository cleanly.

        return Map.of(
                "message", "Faculty registered successfully",
                "email", email,
                "role", "FACULTY"
        );
    }

    /**
     * Optional: keep for demo/testing only.
     * With Basic Auth, login endpoint is not required — the client sends credentials on every request.
     */
    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest request) {

        String username = normalizeEmail(request.getUsername());

        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return Map.of(
                "message", "Login OK",
                "username", user.getUsername(),
                "role", user.getRole()
        );
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication auth) {
        return Map.of(
                "username", auth.getName(),
                "authorities", auth.getAuthorities()
        );
    }

    private String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase();
    }
}
