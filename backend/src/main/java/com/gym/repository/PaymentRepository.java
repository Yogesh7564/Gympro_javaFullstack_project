package com.gym.repository;

import com.gym.entity.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Page<Payment> findByMemberId(Long memberId, Pageable pageable);

    List<Payment> findByMemberId(Long memberId);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'PAID'")
    BigDecimal getTotalRevenue();

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'PAID' AND p.paymentDate BETWEEN :start AND :end")
    BigDecimal getRevenueBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT MONTH(p.paymentDate) as month, SUM(p.amount) as total FROM Payment p " +
           "WHERE p.status = 'PAID' AND YEAR(p.paymentDate) = :year GROUP BY MONTH(p.paymentDate)")
    List<Object[]> getMonthlyRevenue(@Param("year") int year);

    @Query("SELECT p FROM Payment p ORDER BY p.paymentDate DESC")
    List<Payment> findRecentPayments(Pageable pageable);

    long countByStatus(Payment.PaymentStatus status);
}
