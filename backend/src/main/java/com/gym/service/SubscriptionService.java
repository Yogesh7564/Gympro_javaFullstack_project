package com.gym.service;

import com.gym.dto.SubscriptionDto;
import com.gym.entity.Member;
import com.gym.entity.MembershipPlan;
import com.gym.entity.Subscription;
import com.gym.exception.ResourceNotFoundException;
import com.gym.repository.MemberRepository;
import com.gym.repository.MembershipPlanRepository;
import com.gym.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final MemberRepository memberRepository;
    private final MembershipPlanRepository planRepository;
    private final EmailService emailService;

    public List<SubscriptionDto> getMemberSubscriptions(Long memberId) {
        return subscriptionRepository.findByMemberId(memberId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public SubscriptionDto getSubscriptionById(Long id) {
        Subscription sub = subscriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription not found with id: " + id));
        return toDto(sub);
    }

    public SubscriptionDto getActiveSubscription(Long memberId) {
        Subscription sub = subscriptionRepository.findActiveSubscriptionByMemberId(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("No active subscription found for member: " + memberId));
        return toDto(sub);
    }

    @Transactional
    public SubscriptionDto createSubscription(SubscriptionDto dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        MembershipPlan plan = planRepository.findById(dto.getPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        LocalDate startDate = dto.getStartDate() != null ? dto.getStartDate() : LocalDate.now();
        LocalDate endDate = startDate.plusMonths(plan.getDurationMonths());

        Subscription subscription = Subscription.builder()
                .member(member)
                .plan(plan)
                .startDate(startDate)
                .endDate(endDate)
                .amountPaid(dto.getAmountPaid() != null ? dto.getAmountPaid() : plan.getPrice())
                .status(Subscription.SubscriptionStatus.ACTIVE)
                .notes(dto.getNotes())
                .build();

        return toDto(subscriptionRepository.save(subscription));
    }

    @Transactional
    public SubscriptionDto renewSubscription(Long subscriptionId) {
        Subscription existing = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription not found"));

        LocalDate newStart = existing.getEndDate().isAfter(LocalDate.now())
                ? existing.getEndDate() : LocalDate.now();
        LocalDate newEnd = newStart.plusMonths(existing.getPlan().getDurationMonths());

        Subscription renewed = Subscription.builder()
                .member(existing.getMember())
                .plan(existing.getPlan())
                .startDate(newStart)
                .endDate(newEnd)
                .amountPaid(existing.getPlan().getPrice())
                .status(Subscription.SubscriptionStatus.ACTIVE)
                .notes("Renewed from subscription #" + subscriptionId)
                .build();

        existing.setStatus(Subscription.SubscriptionStatus.EXPIRED);
        subscriptionRepository.save(existing);

        return toDto(subscriptionRepository.save(renewed));
    }

    @Transactional
    public void cancelSubscription(Long id) {
        Subscription sub = subscriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription not found"));
        sub.setStatus(Subscription.SubscriptionStatus.CANCELLED);
        subscriptionRepository.save(sub);
    }

    // Runs daily at midnight to mark expired subscriptions
    @Scheduled(cron = "0 0 0 * * *")
    @Transactional
    public void markExpiredSubscriptions() {
        List<Subscription> expired = subscriptionRepository.findExpiredSubscriptions(LocalDate.now());
        expired.forEach(sub -> sub.setStatus(Subscription.SubscriptionStatus.EXPIRED));
        subscriptionRepository.saveAll(expired);
    }

    // Runs daily at 9 AM to send expiry reminders (7 days before)
    @Scheduled(cron = "0 0 9 * * *")
    public void sendExpiryReminders() {
        LocalDate reminderDate = LocalDate.now().plusDays(7);
        List<Subscription> expiring = subscriptionRepository.findExpiringBetween(
                LocalDate.now(), reminderDate);
        expiring.forEach(sub -> {
            try {
                emailService.sendExpiryReminder(
                        sub.getMember().getUser().getEmail(),
                        sub.getMember().getUser().getFirstName(),
                        sub.getEndDate());
            } catch (Exception e) {
                // log and continue
            }
        });
    }

    private SubscriptionDto toDto(Subscription sub) {
        SubscriptionDto dto = new SubscriptionDto();
        dto.setId(sub.getId());
        dto.setMemberId(sub.getMember().getId());
        dto.setMemberName(sub.getMember().getUser().getFirstName() + " " + sub.getMember().getUser().getLastName());
        dto.setMembershipId(sub.getMember().getMembershipId());
        dto.setPlanId(sub.getPlan().getId());
        dto.setPlanName(sub.getPlan().getName());
        dto.setPlanType(sub.getPlan().getPlanType().name());
        dto.setStartDate(sub.getStartDate());
        dto.setEndDate(sub.getEndDate());
        dto.setAmountPaid(sub.getAmountPaid());
        dto.setStatus(sub.getStatus());
        dto.setNotes(sub.getNotes());
        dto.setRemainingDays(sub.getRemainingDays());
        dto.setExpired(sub.isExpired());
        dto.setCreatedAt(sub.getCreatedAt());
        return dto;
    }
}
