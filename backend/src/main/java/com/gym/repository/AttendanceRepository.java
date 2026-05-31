package com.gym.repository;

import com.gym.entity.Attendance;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    Optional<Attendance> findByMemberIdAndAttendanceDate(Long memberId, LocalDate date);

    Page<Attendance> findByMemberIdOrderByAttendanceDateDesc(Long memberId, Pageable pageable);

    List<Attendance> findByAttendanceDateOrderByCheckInTimeAsc(LocalDate date);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.member.id = :memberId")
    long countVisitsByMemberId(@Param("memberId") Long memberId);

    @Query("SELECT COUNT(DISTINCT a.member.id) FROM Attendance a WHERE a.attendanceDate = :date")
    long countPresentMembersOnDate(@Param("date") LocalDate date);

    @Query("SELECT a FROM Attendance a WHERE a.attendanceDate BETWEEN :start AND :end ORDER BY a.attendanceDate DESC")
    List<Attendance> findBetweenDates(@Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT a.attendanceDate, COUNT(a) FROM Attendance a WHERE a.attendanceDate >= :since GROUP BY a.attendanceDate ORDER BY a.attendanceDate")
    List<Object[]> getDailyAttendanceStats(@Param("since") LocalDate since);
}
