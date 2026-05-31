package com.gym.dto;

import com.gym.entity.Payment;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class PaymentDto {
    private Long id;
    private String transactionId;

    @NotNull(message = "Member ID is required")
    private Long memberId;
    private String memberName;
    private String membershipId;

    private Long subscriptionId;

    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;

    @NotNull
    private Payment.PaymentMethod paymentMethod;

    private Payment.PaymentStatus status;
    private String description;
    private String receiptUrl;
    private LocalDateTime paymentDate;
}
