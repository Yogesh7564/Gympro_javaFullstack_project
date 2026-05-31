package com.gym.service;

import com.gym.dto.DashboardDto;
import com.gym.dto.MemberDto;
import com.gym.dto.PaymentDto;
import com.gym.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final MemberRepository memberRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PaymentRepository paymentRepository;
    private final AttendanceRepository attendanceRepository;
    private final PaymentService paymentService;
    private final MemberService memberService;

    public DashboardDto getAdminDashboard() {
        int currentYear = Year.now().getValue();

        // Member stats
        long totalMembers = memberRepository.count();
        long activeMembers = memberRepository.countActiveMembers();
        long expiredMembers = memberRepository.countExpiredMembers();
        long inactiveMembers = memberRepository.countByStatus(com.gym.entity.Member.MemberStatus.INACTIVE);

        // Subscription stats
        long activeSubscriptions = subscriptionRepository.countByStatus(com.gym.entity.Subscription.SubscriptionStatus.ACTIVE);
        long expiredSubscriptions = subscriptionRepository.countByStatus(com.gym.entity.Subscription.SubscriptionStatus.EXPIRED);

        // Payment stats
        BigDecimal totalRevenue = paymentService.getTotalRevenue();
        long pendingPayments = paymentRepository.countByStatus(com.gym.entity.Payment.PaymentStatus.PENDING);
        long overduePayments = paymentRepository.countByStatus(com.gym.entity.Payment.PaymentStatus.OVERDUE);

        // Monthly revenue for current month
        LocalDate now = LocalDate.now();
        BigDecimal monthlyRevenue = paymentRepository.getRevenueBetween(
                now.withDayOfMonth(1).atStartOfDay(),
                now.atTime(23, 59, 59));
        if (monthlyRevenue == null) monthlyRevenue = BigDecimal.ZERO;

        // Attendance stats
        long todayAttendance = attendanceRepository.countPresentMembersOnDate(LocalDate.now());
        long weeklyAttendance = attendanceRepository.findBetweenDates(
                LocalDate.now().minusDays(7), LocalDate.now()).size();

        // Chart data
        List<Map<String, Object>> monthlyRevenueChart = paymentService.getMonthlyRevenue(currentYear);
        List<Map<String, Object>> dailyAttendanceChart = getDailyAttendanceChart(30);

        // Membership distribution
        List<Map<String, Object>> membershipDistribution = new ArrayList<>();
        Map<String, Object> active = new HashMap<>();
        active.put("name", "Active"); active.put("value", activeMembers);
        Map<String, Object> expired = new HashMap<>();
        expired.put("name", "Expired"); expired.put("value", expiredMembers);
        Map<String, Object> inactive = new HashMap<>();
        inactive.put("name", "Inactive"); inactive.put("value", inactiveMembers);
        membershipDistribution.addAll(List.of(active, expired, inactive));

        // Recent data
        List<PaymentDto> recentPayments = paymentService.getRecentPayments(5);
        List<MemberDto> recentMembers = memberRepository.findAll(PageRequest.of(0, 5,
                org.springframework.data.domain.Sort.by("createdAt").descending()))
                .stream().map(memberService::toDto).collect(Collectors.toList());

        return DashboardDto.builder()
                .totalMembers(totalMembers)
                .activeMembers(activeMembers)
                .expiredMembers(expiredMembers)
                .inactiveMembers(inactiveMembers)
                .activeSubscriptions(activeSubscriptions)
                .expiredSubscriptions(expiredSubscriptions)
                .totalRevenue(totalRevenue)
                .monthlyRevenue(monthlyRevenue)
                .pendingPayments(pendingPayments)
                .overduePayments(overduePayments)
                .todayAttendance(todayAttendance)
                .weeklyAttendance(weeklyAttendance)
                .monthlyRevenueChart(monthlyRevenueChart)
                .dailyAttendanceChart(dailyAttendanceChart)
                .membershipDistribution(membershipDistribution)
                .recentPayments(recentPayments)
                .recentMembers(recentMembers)
                .build();
    }

    private List<Map<String, Object>> getDailyAttendanceChart(int days) {
        LocalDate since = LocalDate.now().minusDays(days);
        List<Object[]> results = attendanceRepository.getDailyAttendanceStats(since);
        return results.stream().map(row -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("date", row[0].toString());
            entry.put("count", row[1]);
            return entry;
        }).collect(Collectors.toList());
    }
}
