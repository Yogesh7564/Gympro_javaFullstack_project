package com.gym.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void sendExpiryReminder(String toEmail, String memberName, LocalDate expiryDate) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Gym Membership Expiry Reminder");
            message.setText(String.format(
                "Dear %s,\n\nYour gym membership is expiring on %s.\n" +
                "Please renew your membership to continue enjoying our services.\n\n" +
                "Best regards,\nGym Management Team",
                memberName,
                expiryDate.format(DateTimeFormatter.ofPattern("dd MMM yyyy"))
            ));
            mailSender.send(message);
            log.info("Expiry reminder sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendWelcomeEmail(String toEmail, String memberName, String membershipId, String tempPassword) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Welcome to Our Gym!");
            message.setText(String.format(
                "Dear %s,\n\nWelcome to our gym!\n\n" +
                "Your Membership ID: %s\n" +
                "Temporary Password: %s\n\n" +
                "Please login and change your password.\n\n" +
                "Best regards,\nGym Management Team",
                memberName, membershipId, tempPassword
            ));
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send welcome email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendPasswordResetEmail(String toEmail, String resetLink) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Password Reset Request");
            message.setText(String.format(
                "Click the link below to reset your password:\n\n%s\n\n" +
                "This link expires in 1 hour.\n\nIf you didn't request this, ignore this email.",
                resetLink
            ));
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send password reset email to {}: {}", toEmail, e.getMessage());
        }
    }
}
