package com.gym.controller;

import com.gym.dto.AttendanceDto;
import com.gym.dto.response.ApiResponse;
import com.gym.service.AttendanceService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/attendance")
@RequiredArgsConstructor
@Tag(name = "Attendance", description = "Attendance management APIs")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping("/checkin/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    public ResponseEntity<ApiResponse<AttendanceDto>> checkIn(@PathVariable Long memberId) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.checkIn(memberId), "Check-in successful"));
    }

    @PostMapping("/checkout/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    public ResponseEntity<ApiResponse<AttendanceDto>> checkOut(@PathVariable Long memberId) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.checkOut(memberId), "Check-out successful"));
    }

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    public ResponseEntity<ApiResponse<Page<AttendanceDto>>> getMemberAttendance(
            @PathVariable Long memberId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                attendanceService.getMemberAttendance(memberId, PageRequest.of(page, size))));
    }

    @GetMapping("/today")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    public ResponseEntity<ApiResponse<List<AttendanceDto>>> getTodayAttendance() {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getTodayAttendance()));
    }

    @GetMapping("/range")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    public ResponseEntity<ApiResponse<List<AttendanceDto>>> getAttendanceBetween(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceBetween(start, end)));
    }

    @GetMapping("/member/{memberId}/count")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    public ResponseEntity<ApiResponse<Long>> getMemberVisitCount(@PathVariable Long memberId) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getMemberVisitCount(memberId)));
    }

    @GetMapping("/today/count")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    public ResponseEntity<ApiResponse<Long>> getTodayPresentCount() {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getTodayPresentCount()));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAttendanceStats(
            @RequestParam(defaultValue = "30") int days) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getDailyAttendanceStats(days)));
    }
}
