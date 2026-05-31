package com.gym.controller;

import com.gym.dto.SubscriptionDto;
import com.gym.dto.response.ApiResponse;
import com.gym.service.SubscriptionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/subscriptions")
@RequiredArgsConstructor
@Tag(name = "Subscriptions", description = "Manage member subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    public ResponseEntity<ApiResponse<List<SubscriptionDto>>> getMemberSubscriptions(@PathVariable Long memberId) {
        return ResponseEntity.ok(ApiResponse.success(subscriptionService.getMemberSubscriptions(memberId)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    public ResponseEntity<ApiResponse<SubscriptionDto>> getSubscriptionById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(subscriptionService.getSubscriptionById(id)));
    }

    @GetMapping("/member/{memberId}/active")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    public ResponseEntity<ApiResponse<SubscriptionDto>> getActiveSubscription(@PathVariable Long memberId) {
        return ResponseEntity.ok(ApiResponse.success(subscriptionService.getActiveSubscription(memberId)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<SubscriptionDto>> createSubscription(@RequestBody SubscriptionDto dto) {
        return ResponseEntity.ok(ApiResponse.success(subscriptionService.createSubscription(dto), "Subscription created successfully"));
    }

    @PostMapping("/{id}/renew")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<SubscriptionDto>> renewSubscription(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(subscriptionService.renewSubscription(id), "Subscription renewed successfully"));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> cancelSubscription(@PathVariable Long id) {
        subscriptionService.cancelSubscription(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Subscription cancelled"));
    }
}
