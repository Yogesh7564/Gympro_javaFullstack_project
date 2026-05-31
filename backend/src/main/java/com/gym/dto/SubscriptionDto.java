package com.gym.dto;

import com.gym.entity.Subscription;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class SubscriptionDto {
    private Long id;

    @NotNull(message = "Member ID is required")
    private Long memberId;
    private String memberName;
    private String membershipId;

    @NotNull(message = "Plan ID is required")
    private Long planId;
    private String planName;
    private String planType;

    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal amountPaid;
    private Subscription.SubscriptionStatus status;
    private String notes;
    private long remainingDays;
    private boolean expired;
    private LocalDateTime createdAt;
}
