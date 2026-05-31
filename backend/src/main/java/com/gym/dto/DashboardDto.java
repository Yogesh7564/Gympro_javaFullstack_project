package com.gym.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data @Builder
public class DashboardDto {
    // Member stats
    private long totalMembers;
    private long activeMembers;
    private long expiredMembers;
    private long inactiveMembers;

    // Subscription stats
    private long activeSubscriptions;
    private long expiredSubscriptions;

    // Payment stats
    private BigDecimal totalRevenue;
    private BigDecimal monthlyRevenue;
    private long pendingPayments;
    private long overduePayments;

    // Attendance stats
    private long todayAttendance;
    private long weeklyAttendance;

    // Charts data
    private List<Map<String, Object>> monthlyRevenueChart;
    private List<Map<String, Object>> dailyAttendanceChart;
    private List<Map<String, Object>> membershipDistribution;

    // Recent data
    private List<PaymentDto> recentPayments;
    private List<MemberDto> recentMembers;
}
