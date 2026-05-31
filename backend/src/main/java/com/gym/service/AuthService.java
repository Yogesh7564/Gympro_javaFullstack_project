package com.gym.service;

import com.gym.config.JwtUtils;
import com.gym.dto.RegistrationDto;
import com.gym.dto.request.LoginRequest;
import com.gym.dto.request.RegisterRequest;
import com.gym.dto.response.JwtResponse;
import com.gym.entity.*;
import com.gym.exception.BadRequestException;
import com.gym.exception.ResourceNotFoundException;
import com.gym.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRegistrationRepository registrationRepository;
    private final MemberRepository memberRepository;
    private final MembershipPlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder encoder;
    private final JwtUtils jwtUtils;

    // ── Login ─────────────────────────────────────────────────────────────────
    public JwtResponse login(LoginRequest request) {
        // Check pending/rejected status before attempting auth
        registrationRepository.findByEmail(request.getUsernameOrEmail())
            .ifPresent(reg -> {
                if (reg.getStatus() == UserRegistration.RegistrationStatus.PENDING) {
                    throw new BadRequestException(
                        "Your account is pending admin approval. Please wait.");
                }
                if (reg.getStatus() == UserRegistration.RegistrationStatus.REJECTED) {
                    throw new BadRequestException(
                        "Your registration was rejected. Reason: " +
                        (reg.getRejectionReason() != null ? reg.getRejectionReason() : "Contact admin."));
                }
            });

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsernameOrEmail(), request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        String refreshToken = jwtUtils.generateRefreshToken(
                ((org.springframework.security.core.userdetails.User)
                        authentication.getPrincipal()).getUsername());

        List<String> roles = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority).collect(Collectors.toList());

        User user = userRepository.findByUsername(
                ((org.springframework.security.core.userdetails.User)
                        authentication.getPrincipal()).getUsername()).orElseThrow();

        return JwtResponse.builder()
                .token(jwt).refreshToken(refreshToken).type("Bearer")
                .id(user.getId()).username(user.getUsername())
                .email(user.getEmail()).firstName(user.getFirstName())
                .lastName(user.getLastName()).roles(roles)
                .profilePhoto(user.getProfilePhoto())
                .build();
    }

    // ── Register → creates PENDING request ───────────────────────────────────
    @Transactional
    public void register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername()) ||
            registrationRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail()) ||
            registrationRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already in use");
        }

        UserRegistration reg = UserRegistration.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(encoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phone(request.getPhone())
                .requestedPlanId(request.getRequestedPlanId())
                .requestedPlanName(request.getRequestedPlanName())
                .status(UserRegistration.RegistrationStatus.PENDING)
                .build();

        registrationRepository.save(reg);
    }

    // ── Get registrations ─────────────────────────────────────────────────────
    public Page<RegistrationDto> getPendingRegistrations(Pageable pageable) {
        return registrationRepository
                .findByStatus(UserRegistration.RegistrationStatus.PENDING, pageable)
                .map(this::toDto);
    }

    public Page<RegistrationDto> getAllRegistrations(Pageable pageable) {
        return registrationRepository.findAll(pageable).map(this::toDto);
    }

    public long countPending() {
        return registrationRepository.countByStatus(UserRegistration.RegistrationStatus.PENDING);
    }

    // ── Approve ───────────────────────────────────────────────────────────────
    @Transactional
    public void approveRegistration(Long registrationId, Long adminId, Long overridePlanId) {
        UserRegistration reg = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found"));

        if (reg.getStatus() != UserRegistration.RegistrationStatus.PENDING) {
            throw new BadRequestException("Registration is not in PENDING state");
        }

        // 1. Create User account
        User user = User.builder()
                .username(reg.getUsername())
                .email(reg.getEmail())
                .password(reg.getPassword())
                .firstName(reg.getFirstName())
                .lastName(reg.getLastName())
                .phone(reg.getPhone())
                .enabled(true)
                .roles(Set.of(getRole(Role.ERole.ROLE_MEMBER)))
                .build();
        user = userRepository.save(user);

        // 2. Create Member record
        Member member = Member.builder()
                .membershipId(generateMembershipId())
                .user(user)
                .status(Member.MemberStatus.ACTIVE)
                .build();
        final Member savedMember = memberRepository.save(member);

        // 3. Determine which plan to use (admin override > user requested > none)
        Long planId = overridePlanId != null ? overridePlanId : reg.getRequestedPlanId();

        if (planId != null) {
            planRepository.findById(planId).ifPresent(plan -> {
                // 4. Create Subscription
                LocalDate startDate = LocalDate.now();
                LocalDate endDate   = startDate.plusMonths(plan.getDurationMonths());

                Subscription sub = Subscription.builder()
                        .member(savedMember)
                        .plan(plan)
                        .startDate(startDate)
                        .endDate(endDate)
                        .amountPaid(plan.getPrice())
                        .status(Subscription.SubscriptionStatus.ACTIVE)
                        .notes("Auto-created on admin approval")
                        .build();
                subscriptionRepository.save(sub);

                // 5. Create Payment record
                Payment payment = Payment.builder()
                        .transactionId("TXN" + System.currentTimeMillis())
                        .member(savedMember)
                        .subscription(sub)
                        .amount(plan.getPrice())
                        .paymentMethod(Payment.PaymentMethod.CASH)
                        .status(Payment.PaymentStatus.PENDING)
                        .description("Initial membership — " + plan.getName())
                        .build();
                paymentRepository.save(payment);
            });
        }

        // 6. Mark registration approved
        reg.setStatus(UserRegistration.RegistrationStatus.APPROVED);
        reg.setApprovedByAdminId(adminId);
        reg.setApprovedAt(LocalDateTime.now());
        registrationRepository.save(reg);
    }

    // ── Reject ────────────────────────────────────────────────────────────────
    @Transactional
    public void rejectRegistration(Long registrationId, String reason) {
        UserRegistration reg = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found"));

        if (reg.getStatus() != UserRegistration.RegistrationStatus.PENDING) {
            throw new BadRequestException("Registration is not in PENDING state");
        }

        reg.setStatus(UserRegistration.RegistrationStatus.REJECTED);
        reg.setRejectionReason(reason);
        registrationRepository.save(reg);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────
    private Role getRole(Role.ERole roleName) {
        return roleRepository.findByName(roleName)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleName));
    }

    private String generateMembershipId() {
        String id;
        do {
            id = "GYM" + String.format("%06d", (int)(Math.random() * 1000000));
        } while (memberRepository.findByMembershipId(id).isPresent());
        return id;
    }

    private RegistrationDto toDto(UserRegistration reg) {
        RegistrationDto dto = new RegistrationDto();
        dto.setId(reg.getId());
        dto.setUsername(reg.getUsername());
        dto.setEmail(reg.getEmail());
        dto.setFirstName(reg.getFirstName());
        dto.setLastName(reg.getLastName());
        dto.setPhone(reg.getPhone());
        dto.setRequestedPlanId(reg.getRequestedPlanId());
        dto.setRequestedPlanName(reg.getRequestedPlanName());
        dto.setStatus(reg.getStatus());
        dto.setRejectionReason(reg.getRejectionReason());
        dto.setCreatedAt(reg.getCreatedAt());
        dto.setApprovedAt(reg.getApprovedAt());
        return dto;
    }
}
