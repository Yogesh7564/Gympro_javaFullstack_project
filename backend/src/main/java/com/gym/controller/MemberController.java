package com.gym.controller;

import com.gym.dto.MemberDto;
import com.gym.dto.response.ApiResponse;
import com.gym.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/members")
@RequiredArgsConstructor
@Tag(name = "Members", description = "Member management APIs")
public class MemberController {

    private final MemberService memberService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    @Operation(summary = "Get all members with pagination and search")
    public ResponseEntity<ApiResponse<Page<MemberDto>>> getAllMembers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Page<MemberDto> members = memberService.getAllMembers(search, PageRequest.of(page, size, sort));
        return ResponseEntity.ok(ApiResponse.success(members));
    }

    @GetMapping("/by-user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    @Operation(summary = "Get member by user ID")
    public ResponseEntity<ApiResponse<MemberDto>> getMemberByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(memberService.getMemberByUserId(userId)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    @Operation(summary = "Get member by ID")
    public ResponseEntity<ApiResponse<MemberDto>> getMemberById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(memberService.getMemberById(id)));
    }

    @GetMapping("/membership/{membershipId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    @Operation(summary = "Get member by membership ID")
    public ResponseEntity<ApiResponse<MemberDto>> getMemberByMembershipId(@PathVariable String membershipId) {
        return ResponseEntity.ok(ApiResponse.success(memberService.getMemberByMembershipId(membershipId)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new member")
    public ResponseEntity<ApiResponse<MemberDto>> createMember(
            @RequestBody MemberDto dto,
            @RequestParam(required = false) String tempPassword) {
        MemberDto created = memberService.createMember(dto, tempPassword);
        return ResponseEntity.ok(ApiResponse.success(created, "Member created successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'MEMBER')")
    @Operation(summary = "Update member details")
    public ResponseEntity<ApiResponse<MemberDto>> updateMember(@PathVariable Long id, @RequestBody MemberDto dto) {
        return ResponseEntity.ok(ApiResponse.success(memberService.updateMember(id, dto), "Member updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a member")
    public ResponseEntity<ApiResponse<Void>> deleteMember(@PathVariable Long id) {
        memberService.deleteMember(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Member deleted successfully"));
    }

    @PostMapping(value = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'MEMBER')")
    @Operation(summary = "Upload member profile photo")
    public ResponseEntity<ApiResponse<String>> uploadPhoto(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {
        String photoUrl = memberService.uploadProfilePhoto(id, file);
        return ResponseEntity.ok(ApiResponse.success(photoUrl, "Photo uploaded successfully"));
    }

    @GetMapping("/trainer/{trainerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    @Operation(summary = "Get members assigned to a trainer")
    public ResponseEntity<ApiResponse<List<MemberDto>>> getMembersByTrainer(@PathVariable Long trainerId) {
        return ResponseEntity.ok(ApiResponse.success(memberService.getMembersByTrainer(trainerId)));
    }
}
