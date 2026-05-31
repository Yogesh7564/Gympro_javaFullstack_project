package com.gym.service;

import com.gym.dto.PaymentDto;
import com.gym.entity.Member;
import com.gym.entity.Payment;
import com.gym.entity.Subscription;
import com.gym.exception.ResourceNotFoundException;
import com.gym.repository.MemberRepository;
import com.gym.repository.PaymentRepository;
import com.gym.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final MemberRepository memberRepository;
    private final SubscriptionRepository subscriptionRepository;

    public Page<PaymentDto> getAllPayments(Pageable pageable) {
        return paymentRepository.findAll(pageable).map(this::toDto);
    }

    public Page<PaymentDto> getMemberPayments(Long memberId, Pageable pageable) {
        return paymentRepository.findByMemberId(memberId, pageable).map(this::toDto);
    }

    public PaymentDto getPaymentById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id: " + id));
        return toDto(payment);
    }

    @Transactional
    public PaymentDto recordPayment(PaymentDto dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        Payment payment = Payment.builder()
                .transactionId(generateTransactionId())
                .member(member)
                .amount(dto.getAmount())
                .paymentMethod(dto.getPaymentMethod())
                .status(dto.getStatus() != null ? dto.getStatus() : Payment.PaymentStatus.PAID)
                .description(dto.getDescription())
                .build();

        if (dto.getSubscriptionId() != null) {
            Subscription sub = subscriptionRepository.findById(dto.getSubscriptionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Subscription not found"));
            payment.setSubscription(sub);
        }

        return toDto(paymentRepository.save(payment));
    }

    @Transactional
    public PaymentDto updatePaymentStatus(Long id, Payment.PaymentStatus status) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        payment.setStatus(status);
        payment.setUpdatedAt(LocalDateTime.now());
        return toDto(paymentRepository.save(payment));
    }

    public BigDecimal getTotalRevenue() {
        BigDecimal total = paymentRepository.getTotalRevenue();
        return total != null ? total : BigDecimal.ZERO;
    }

    public List<Map<String, Object>> getMonthlyRevenue(int year) {
        List<Object[]> results = paymentRepository.getMonthlyRevenue(year);
        List<Map<String, Object>> chartData = new ArrayList<>();
        String[] months = {"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"};

        // Initialize all months with 0
        for (int i = 0; i < 12; i++) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("month", months[i]);
            entry.put("revenue", BigDecimal.ZERO);
            chartData.add(entry);
        }

        // Fill in actual data
        for (Object[] row : results) {
            int monthIndex = ((Number) row[0]).intValue() - 1;
            chartData.get(monthIndex).put("revenue", row[1]);
        }

        return chartData;
    }

    public List<PaymentDto> getRecentPayments(int limit) {
        return paymentRepository.findRecentPayments(PageRequest.of(0, limit))
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    private String generateTransactionId() {
        return "TXN" + System.currentTimeMillis() + (int)(Math.random() * 1000);
    }

    private PaymentDto toDto(Payment payment) {
        PaymentDto dto = new PaymentDto();
        dto.setId(payment.getId());
        dto.setTransactionId(payment.getTransactionId());
        dto.setMemberId(payment.getMember().getId());
        dto.setMemberName(payment.getMember().getUser().getFirstName() + " " + payment.getMember().getUser().getLastName());
        dto.setMembershipId(payment.getMember().getMembershipId());
        if (payment.getSubscription() != null) {
            dto.setSubscriptionId(payment.getSubscription().getId());
        }
        dto.setAmount(payment.getAmount());
        dto.setPaymentMethod(payment.getPaymentMethod());
        dto.setStatus(payment.getStatus());
        dto.setDescription(payment.getDescription());
        dto.setReceiptUrl(payment.getReceiptUrl());
        dto.setPaymentDate(payment.getPaymentDate());
        return dto;
    }
}
