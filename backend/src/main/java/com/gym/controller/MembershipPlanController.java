package com.gym.controller;

import com.gym.dto.MembershipPlanDto;
import com.gym.dto.response.ApiResponse;
import com.gym.service.MembershipPlanService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/plans")
@RequiredArgsConstructor
@Tag(name = "Membership Plans", description = "Manage gym membership plans")
public class MembershipPlanController {

    private final MembershipPlanService planService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<MembershipPlanDto>>> getAllPlans() {
        return ResponseEntity.ok(ApiResponse.success(planService.getAllPlans()));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<MembershipPlanDto>>> getActivePlans() {
        return ResponseEntity.ok(ApiResponse.success(planService.getActivePlans()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MembershipPlanDto>> getPlanById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(planService.getPlanById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MembershipPlanDto>> createPlan(@Valid @RequestBody MembershipPlanDto dto) {
        return ResponseEntity.ok(ApiResponse.success(planService.createPlan(dto), "Plan created successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MembershipPlanDto>> updatePlan(@PathVariable Long id, @Valid @RequestBody MembershipPlanDto dto) {
        return ResponseEntity.ok(ApiResponse.success(planService.updatePlan(id, dto), "Plan updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePlan(@PathVariable Long id) {
        planService.deletePlan(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Plan deleted successfully"));
    }
}
