
package com.doceasy.backend.organization.invitation.controller;

import com.doceasy.backend.organization.invitation.dto.OrganizationInvitationRequest;
import com.doceasy.backend.organization.invitation.dto.OrganizationInvitationResponse;
import com.doceasy.backend.organization.invitation.service.OrganizationInvitationService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 조직 초대 REST API
 *
 * OWNER의 초대 발송, 목록 조회 및 취소 기능을 제공한다.
 */
@RestController
@RequestMapping("/api/organizations/{organizationId}/invitations")
@RequiredArgsConstructor
public class OrganizationInvitationController {

    private final OrganizationInvitationService invitationService;

    // =====================================================
    // 1. 조직 회원 초대 발송
    // =====================================================

    @PostMapping
    public ResponseEntity<Map<String, String>> sendInvitation(
            @PathVariable Long organizationId,
            @AuthenticationPrincipal Long memberId,
            @Valid @RequestBody OrganizationInvitationRequest request
    ) {

        invitationService.sendInvitation(
                organizationId,
                memberId,
                request.email()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "조직 초대 이메일이 발송되었습니다."
                )
        );
    }


    // =====================================================
    // 2. 조직 초대 목록 조회
    // =====================================================

    @GetMapping
    public ResponseEntity<List<OrganizationInvitationResponse>> getInvitations(
            @PathVariable Long organizationId,
            @AuthenticationPrincipal Long memberId
    ) {

        return ResponseEntity.ok(
                invitationService.getInvitations(
                        organizationId,
                        memberId
                )
        );
    }


    // =====================================================
    // 3. 조직 초대 취소
    // =====================================================

    @DeleteMapping("/{invitationId}")
    public ResponseEntity<Map<String, String>> cancelInvitation(
            @PathVariable Long organizationId,
            @PathVariable Long invitationId,
            @AuthenticationPrincipal Long memberId
    ) {

        invitationService.cancelInvitation(
                organizationId,
                invitationId,
                memberId
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "조직 초대가 취소되었습니다."
                )
        );
    }
}
