package com.gym.dto;

import com.gym.entity.Member;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class MemberDto {
    private Long id;
    private String membershipId;
    private Long userId;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private String profilePhoto;
    private String address;
    private String city;
    private String state;
    private String zipCode;
    private LocalDate dateOfBirth;
    private Member.Gender gender;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String bloodGroup;
    private String medicalConditions;
    private Member.MemberStatus status;
    private Long trainerId;
    private String trainerName;
    private LocalDateTime createdAt;
    // subscription info
    private String subscriptionStatus;
    private LocalDate subscriptionEndDate;
    private Long remainingDays;
}
