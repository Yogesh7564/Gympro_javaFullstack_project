package com.gym.controller;

import com.gym.dto.RegistrationDto;
import com.gym.dto.request.LoginRequest;
import com.gym.dto.request.RegisterRequest;
import com.gym.dto.response.ApiResponse;
import com.gym.dto.response.JwtResponse;
import com.gym.entity.User;
import com.gym.repository.UserRepository;
import com.gym.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Login, Register, Approval management")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/login")
    @Operation(summary = "Login")
    public ResponseEntity<ApiResponse<JwtResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.success(authService.login(request), "Login successful"));
    }

    @PostMapping("/register")
    @Operation(summary = "Register — creates a PENDING approval request")
    public ResponseEntity<ApiResponse<Void>> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return ResponseEntity.ok(ApiResponse.success(null,
            "Registration submitted! Please wait for admin approval before logging in."));
    }

    // ── Admin approval endpoints ──────────────────────────────────────────────

    @GetMapping("/registrations/pending")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @Operation(summary = "Get all pending registrations")
    public ResponseEntity<ApiResponse<Page<RegistrationDto>>> getPending(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(
            authService.getPendingRegistrations(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/registrations")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @Operation(summary = "Get all registrations")
    public ResponseEntity<ApiResponse<Page<RegistrationDto>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(
            authService.getAllRegistrations(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/registrations/pending/count")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @Operation(summary = "Count pending registrations")
    public ResponseEntity<ApiResponse<Long>> countPending() {
        return ResponseEntity.ok(ApiResponse.success(authService.countPending()));
    }

    @PostMapping("/registrations/{id}/approve")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @Operation(summary = "Approve a registration — optionally assign a plan")
    public ResponseEntity<ApiResponse<Void>> approve(
            @PathVariable Long id,
            @RequestParam(required = false) Long planId,
            Authentication authentication) {
        User admin = userRepository.findByUsername(authentication.getName()).orElseThrow();
        authService.approveRegistration(id, admin.getId(), planId);
        return ResponseEntity.ok(ApiResponse.success(null, "Registration approved successfully"));
    }

    @PostMapping("/registrations/{id}/reject")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @Operation(summary = "Reject a registration")
    public ResponseEntity<ApiResponse<Void>> reject(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "Does not meet requirements") String reason) {
        authService.rejectRegistration(id, reason);
        return ResponseEntity.ok(ApiResponse.success(null, "Registration rejected"));
    }
}
