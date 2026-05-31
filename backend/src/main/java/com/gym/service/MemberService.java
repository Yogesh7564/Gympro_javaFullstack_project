package com.gym.service;

import com.gym.dto.MemberDto;
import com.gym.dto.request.RegisterRequest;
import com.gym.entity.Member;
import com.gym.entity.Role;
import com.gym.entity.Subscription;
import com.gym.entity.User;
import com.gym.exception.BadRequestException;
import com.gym.exception.ResourceNotFoundException;
import com.gym.repository.MemberRepository;
import com.gym.repository.SubscriptionRepository;
import com.gym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final UserRepository userRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String UPLOAD_DIR = "./uploads/profiles/";

    public Page<MemberDto> getAllMembers(String search, Pageable pageable) {
        Page<Member> members;
        if (search != null && !search.isBlank()) {
            members = memberRepository.searchMembers(search, pageable);
        } else {
            members = memberRepository.findAll(pageable);
        }
        return members.map(this::toDto);
    }

    public MemberDto getMemberById(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));
        return toDto(member);
    }

    public MemberDto getMemberByMembershipId(String membershipId) {
        Member member = memberRepository.findByMembershipId(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with membership ID: " + membershipId));
        return toDto(member);
    }

    public MemberDto getMemberByUserId(Long userId) {
        Member member = memberRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found for user ID: " + userId));
        return toDto(member);
    }

    @Transactional
    public MemberDto createMember(MemberDto dto, String tempPassword) {
        // Create user account
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new BadRequestException("Email already in use");
        }

        User user = User.builder()
                .username(dto.getEmail().split("@")[0] + "_" + System.currentTimeMillis() % 10000)
                .email(dto.getEmail())
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .phone(dto.getPhone())
                .password(passwordEncoder.encode(tempPassword != null ? tempPassword : "Member@123"))
                .enabled(true)
                .build();

        // Assign ROLE_MEMBER
        user = userRepository.save(user);

        String membershipId = generateMembershipId();

        Member member = Member.builder()
                .membershipId(membershipId)
                .user(user)
                .address(dto.getAddress())
                .city(dto.getCity())
                .state(dto.getState())
                .zipCode(dto.getZipCode())
                .dateOfBirth(dto.getDateOfBirth())
                .gender(dto.getGender())
                .emergencyContactName(dto.getEmergencyContactName())
                .emergencyContactPhone(dto.getEmergencyContactPhone())
                .bloodGroup(dto.getBloodGroup())
                .medicalConditions(dto.getMedicalConditions())
                .status(Member.MemberStatus.ACTIVE)
                .build();

        if (dto.getTrainerId() != null) {
            User trainer = userRepository.findById(dto.getTrainerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));
            member.setTrainer(trainer);
        }

        return toDto(memberRepository.save(member));
    }

    @Transactional
    public MemberDto updateMember(Long id, MemberDto dto) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));

        User user = member.getUser();
        user.setFirstName(dto.getFirstName());
        user.setLastName(dto.getLastName());
        user.setPhone(dto.getPhone());
        userRepository.save(user);

        member.setAddress(dto.getAddress());
        member.setCity(dto.getCity());
        member.setState(dto.getState());
        member.setZipCode(dto.getZipCode());
        member.setDateOfBirth(dto.getDateOfBirth());
        member.setGender(dto.getGender());
        member.setEmergencyContactName(dto.getEmergencyContactName());
        member.setEmergencyContactPhone(dto.getEmergencyContactPhone());
        member.setBloodGroup(dto.getBloodGroup());
        member.setMedicalConditions(dto.getMedicalConditions());
        member.setStatus(dto.getStatus());

        if (dto.getTrainerId() != null) {
            User trainer = userRepository.findById(dto.getTrainerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));
            member.setTrainer(trainer);
        }

        return toDto(memberRepository.save(member));
    }

    @Transactional
    public void deleteMember(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));
        memberRepository.delete(member);
    }

    @Transactional
    public String uploadProfilePhoto(Long memberId, MultipartFile file) throws IOException {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath);

        String photoUrl = "/uploads/profiles/" + filename;
        member.getUser().setProfilePhoto(photoUrl);
        userRepository.save(member.getUser());

        return photoUrl;
    }

    public List<MemberDto> getMembersByTrainer(Long trainerId) {
        return memberRepository.findByTrainerId(trainerId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    private String generateMembershipId() {
        String id;
        do {
            id = "GYM" + String.format("%06d", (int)(Math.random() * 1000000));
        } while (memberRepository.findByMembershipId(id).isPresent());
        return id;
    }

    public MemberDto toDto(Member member) {
        MemberDto dto = new MemberDto();
        dto.setId(member.getId());
        dto.setMembershipId(member.getMembershipId());

        // Null-safe user access
        if (member.getUser() != null) {
            dto.setUserId(member.getUser().getId());
            dto.setUsername(member.getUser().getUsername());
            dto.setEmail(member.getUser().getEmail());
            dto.setFirstName(member.getUser().getFirstName() != null ? member.getUser().getFirstName().trim() : "");
            dto.setLastName(member.getUser().getLastName() != null ? member.getUser().getLastName().trim() : "");
            dto.setPhone(member.getUser().getPhone());
            dto.setProfilePhoto(member.getUser().getProfilePhoto());
        }

        dto.setAddress(member.getAddress());
        dto.setCity(member.getCity());
        dto.setState(member.getState());
        dto.setZipCode(member.getZipCode());
        dto.setDateOfBirth(member.getDateOfBirth());
        dto.setGender(member.getGender());
        dto.setEmergencyContactName(member.getEmergencyContactName());
        dto.setEmergencyContactPhone(member.getEmergencyContactPhone());
        dto.setBloodGroup(member.getBloodGroup());
        dto.setMedicalConditions(member.getMedicalConditions());
        dto.setStatus(member.getStatus() != null ? member.getStatus() : Member.MemberStatus.ACTIVE);
        dto.setCreatedAt(member.getCreatedAt());

        if (member.getTrainer() != null) {
            dto.setTrainerId(member.getTrainer().getId());
            String trainerFirst = member.getTrainer().getFirstName() != null ? member.getTrainer().getFirstName() : "";
            String trainerLast  = member.getTrainer().getLastName()  != null ? member.getTrainer().getLastName()  : "";
            dto.setTrainerName((trainerFirst + " " + trainerLast).trim());
        }

        // Active subscription info — safe lookup
        try {
            Optional<Subscription> activeSub = subscriptionRepository.findActiveSubscriptionByMemberId(member.getId());
            activeSub.ifPresent(sub -> {
                dto.setSubscriptionStatus(sub.getStatus().name());
                dto.setSubscriptionEndDate(sub.getEndDate());
                dto.setRemainingDays(sub.getRemainingDays());
            });
        } catch (Exception ignored) {
            // No subscription — leave fields null
        }

        return dto;
    }
}
