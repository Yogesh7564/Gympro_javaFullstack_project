package com.gym.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Holds pending signup requests until admin approves/rejects them.
 */
@Entity
@Table(name = "user_registrations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;   // already encoded

    private String firstName;
    private String lastName;
    private String phone;

    // Plan the user selected during signup (optional)
    private Long requestedPlanId;
    private String requestedPlanName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RegistrationStatus status = RegistrationStatus.PENDING;

    private String rejectionReason;

    // Set by admin when approving
    private Long approvedByAdminId;
    private LocalDateTime approvedAt;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum RegistrationStatus {
        PENDING, APPROVED, REJECTED
    }
}
