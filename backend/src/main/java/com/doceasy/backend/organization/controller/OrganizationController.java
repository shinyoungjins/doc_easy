
package com.doceasy.backend.organization.controller;

import com.doceasy.backend.organization.dto.OrganizationResponse;
import com.doceasy.backend.organization.dto.OrganizationDetailResponse;
import com.doceasy.backend.organization.dto.OrganizationUpdateRequest;
import com.doceasy.backend.organization.dto.OrganizationMemberResponse;
import com.doceasy.backend.organization.dto.OrganizationMemberHistoryResponse;
import com.doceasy.backend.organization.dto.OrganizationCreateRequest;
import com.doceasy.backend.organization.service.OrganizationService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 조직 및 워크스페이스 관련 REST API Controller
 */
@RestController
@RequestMapping("/api/organizations")
@RequiredArgsConstructor
public class OrganizationController {

    private final OrganizationService organizationService;

    // =====================================================
    // 1. 워크스페이스 생성
    // =====================================================

    @PostMapping
    public ResponseEntity<Map<String, Object>> createWorkspace(
            @AuthenticationPrincipal Long memberId,
            @Valid @RequestBody OrganizationCreateRequest request
    ) {

        Long organizationId =
                organizationService.createWorkspace(
                        memberId,
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                        "organizationId", organizationId,
                        "status", "ACTIVE",
                        "message", "워크스페이스가 생성되었습니다."
                ));
    }


    // =====================================================
    // 2. 내 조직 목록 조회
    // =====================================================

    @GetMapping("/my")
    public ResponseEntity<List<OrganizationResponse>> getMyOrganizations(
            @AuthenticationPrincipal Long memberId
    ) {
        return ResponseEntity.ok(
                organizationService.getMyOrganizations(memberId)
        );
    }


    // =====================================================
    // 3. 조직 상세 정보 조회
    // =====================================================

    @GetMapping("/{organizationId}")
    public ResponseEntity<OrganizationDetailResponse> getMyOrganization(
            @PathVariable Long organizationId,
            @AuthenticationPrincipal Long memberId
    ) {
        return ResponseEntity.ok(
                organizationService.getMyOrganization(
                        organizationId,
                        memberId
                )
        );
    }


    // =====================================================
    // 4. 조직 정보 수정
    // =====================================================

    @PutMapping("/{organizationId}")
    public ResponseEntity<Map<String, String>> updateMyOrganization(
            @PathVariable Long organizationId,
            @AuthenticationPrincipal Long memberId,
            @Valid @RequestBody OrganizationUpdateRequest request
    ) {

        organizationService.updateMyOrganization(
                organizationId,
                memberId,
                request
        );

        return ResponseEntity.ok(
                Map.of("message", "조직 정보가 수정되었습니다.")
        );
    }


    // =====================================================
    // 5. 조직 회원 목록 조회
    // =====================================================

    @GetMapping("/{organizationId}/members")
    public ResponseEntity<List<OrganizationMemberResponse>> getOrganizationMembers(
            @PathVariable Long organizationId,
            @AuthenticationPrincipal Long memberId
    ) {
        return ResponseEntity.ok(
                organizationService.getOrganizationMembers(
                        organizationId,
                        memberId
                )
        );
    }


    // =====================================================
    // 6. 조직 회원 소속 해제
    // =====================================================

    @DeleteMapping("/{organizationId}/members/{targetMemberId}")
    public ResponseEntity<Map<String, String>> withdrawOrganizationMember(
            @PathVariable Long organizationId,
            @PathVariable Long targetMemberId,
            @AuthenticationPrincipal Long memberId
    ) {

        organizationService.withdrawOrganizationMember(
                organizationId,
                targetMemberId,
                memberId
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "조직 회원의 소속이 해제되었습니다."
                )
        );
    }


    // =====================================================
    // 7. 조직 회원 이력 조회
    // =====================================================

    @GetMapping("/{organizationId}/members/history")
    public ResponseEntity<List<OrganizationMemberHistoryResponse>> getOrganizationMemberHistory(
            @PathVariable Long organizationId,
            @AuthenticationPrincipal Long memberId
    ) {
        return ResponseEntity.ok(
                organizationService.getOrganizationMemberHistory(
                        organizationId,
                        memberId
                )
        );
    }
}
