package com.gym.dto;

import com.gym.entity.UserRegistration;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RegistrationDto {
    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private Long requestedPlanId;
    private String requestedPlanName;
    private UserRegistration.RegistrationStatus status;
    private String rejectionReason;
    private LocalDateTime createdAt;
    private LocalDateTime approvedAt;
}
