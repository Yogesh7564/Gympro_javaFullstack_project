package com.gym.dto;

import com.gym.entity.Attendance;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
public class AttendanceDto {
    private Long id;
    private Long memberId;
    private String memberName;
    private String membershipId;
    private String profilePhoto;
    private LocalDate attendanceDate;
    private LocalTime checkInTime;
    private LocalTime checkOutTime;
    private Attendance.AttendanceStatus status;
    private String notes;
    private LocalDateTime createdAt;
}
