package com.gym.service;

import com.gym.dto.MembershipPlanDto;
import com.gym.entity.MembershipPlan;
import com.gym.exception.ResourceNotFoundException;
import com.gym.repository.MembershipPlanRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MembershipPlanService {

    private final MembershipPlanRepository planRepository;
    private final ModelMapper modelMapper;

    public List<MembershipPlanDto> getAllPlans() {
        return planRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<MembershipPlanDto> getActivePlans() {
        return planRepository.findByActiveTrue().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public MembershipPlanDto getPlanById(Long id) {
        MembershipPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found with id: " + id));
        return toDto(plan);
    }

    @Transactional
    public MembershipPlanDto createPlan(MembershipPlanDto dto) {
        MembershipPlan plan = modelMapper.map(dto, MembershipPlan.class);
        return toDto(planRepository.save(plan));
    }

    @Transactional
    public MembershipPlanDto updatePlan(Long id, MembershipPlanDto dto) {
        MembershipPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found with id: " + id));

        plan.setName(dto.getName());
        plan.setDescription(dto.getDescription());
        plan.setPlanType(dto.getPlanType());
        plan.setDurationMonths(dto.getDurationMonths());
        plan.setPrice(dto.getPrice());
        plan.setFeatures(dto.getFeatures());
        plan.setActive(dto.isActive());

        return toDto(planRepository.save(plan));
    }

    @Transactional
    public void deletePlan(Long id) {
        MembershipPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found with id: " + id));
        planRepository.delete(plan);
    }

    private MembershipPlanDto toDto(MembershipPlan plan) {
        return modelMapper.map(plan, MembershipPlanDto.class);
    }
}
