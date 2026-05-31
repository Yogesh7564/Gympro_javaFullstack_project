package com.gym.service;

import com.gym.dto.AttendanceDto;
import com.gym.entity.Attendance;
import com.gym.entity.Member;
import com.gym.exception.BadRequestException;
import com.gym.exception.ResourceNotFoundException;
import com.gym.repository.AttendanceRepository;
import com.gym.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final MemberRepository memberRepository;

    @Transactional
    public AttendanceDto checkIn(Long memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        LocalDate today = LocalDate.now();
        if (attendanceRepository.findByMemberIdAndAttendanceDate(memberId, today).isPresent()) {
            throw new BadRequestException("Member already checked in today");
        }

        Attendance attendance = Attendance.builder()
                .member(member)
                .attendanceDate(today)
                .checkInTime(LocalTime.now())
                .status(Attendance.AttendanceStatus.PRESENT)
                .build();

        return toDto(attendanceRepository.save(attendance));
    }

    @Transactional
    public AttendanceDto checkOut(Long memberId) {
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findByMemberIdAndAttendanceDate(memberId, today)
                .orElseThrow(() -> new ResourceNotFoundException("No check-in found for today"));

        attendance.setCheckOutTime(LocalTime.now());
        return toDto(attendanceRepository.save(attendance));
    }

    public Page<AttendanceDto> getMemberAttendance(Long memberId, Pageable pageable) {
        return attendanceRepository.findByMemberIdOrderByAttendanceDateDesc(memberId, pageable)
                .map(this::toDto);
    }

    public List<AttendanceDto> getTodayAttendance() {
        return attendanceRepository.findByAttendanceDateOrderByCheckInTimeAsc(LocalDate.now())
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<AttendanceDto> getAttendanceBetween(LocalDate start, LocalDate end) {
        return attendanceRepository.findBetweenDates(start, end)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public long getMemberVisitCount(Long memberId) {
        return attendanceRepository.countVisitsByMemberId(memberId);
    }

    public long getTodayPresentCount() {
        return attendanceRepository.countPresentMembersOnDate(LocalDate.now());
    }

    public List<java.util.Map<String, Object>> getDailyAttendanceStats(int days) {
        LocalDate since = LocalDate.now().minusDays(days);
        List<Object[]> results = attendanceRepository.getDailyAttendanceStats(since);
        return results.stream().map(row -> {
            java.util.Map<String, Object> entry = new java.util.LinkedHashMap<>();
            entry.put("date", row[0].toString());
            entry.put("count", row[1]);
            return entry;
        }).collect(Collectors.toList());
    }

    private AttendanceDto toDto(Attendance attendance) {
        AttendanceDto dto = new AttendanceDto();
        dto.setId(attendance.getId());
        dto.setMemberId(attendance.getMember().getId());
        dto.setMemberName(attendance.getMember().getUser().getFirstName() + " " + attendance.getMember().getUser().getLastName());
        dto.setMembershipId(attendance.getMember().getMembershipId());
        dto.setProfilePhoto(attendance.getMember().getUser().getProfilePhoto());
        dto.setAttendanceDate(attendance.getAttendanceDate());
        dto.setCheckInTime(attendance.getCheckInTime());
        dto.setCheckOutTime(attendance.getCheckOutTime());
        dto.setStatus(attendance.getStatus());
        dto.setNotes(attendance.getNotes());
        dto.setCreatedAt(attendance.getCreatedAt());
        return dto;
    }
}
