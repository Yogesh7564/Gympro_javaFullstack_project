package com.gym.dto;

import com.gym.entity.MembershipPlan;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class MembershipPlanDto {
    private Long id;

    @NotBlank(message = "Plan name is required")
    private String name;

    private String description;

    @NotNull(message = "Plan type is required")
    private MembershipPlan.PlanType planType;

    @NotNull @Min(1)
    private Integer durationMonths;

    @NotNull @DecimalMin("0.01")
    private BigDecimal price;

    private String features;
    private boolean active;
    private LocalDateTime createdAt;
}
