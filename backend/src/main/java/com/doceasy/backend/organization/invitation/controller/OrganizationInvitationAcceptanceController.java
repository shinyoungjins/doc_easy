
package com.doceasy.backend.organization.invitation.controller;

import com.doceasy.backend.organization.invitation.dto.OrganizationInvitationAcceptRequest;
import com.doceasy.backend.organization.invitation.dto.OrganizationInvitationAcceptanceInfo;
import com.doceasy.backend.organization.invitation.service.OrganizationInvitationService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 조직 초대 수락 Controller
 *
 * 이메일로 초대받은 회원이 로그인한 상태에서
 * 조직 가입을 진행할 수 있도록 API를 제공한다.
 */
@RestController
@RequestMapping("/api/organizations/invitations")
@RequiredArgsConstructor
public class OrganizationInvitationAcceptanceController {

    private final OrganizationInvitationService invitationService;

    // =====================================================
    // 조직 초대 수락
    // =====================================================

    @PostMapping("/accept")
    public ResponseEntity<Map<String, Object>> acceptInvitation(

            // 현재 로그인한 회원 ID
            @AuthenticationPrincipal Long memberId,

            // 이메일 초대 토큰
            @Valid @RequestBody
            OrganizationInvitationAcceptRequest request

    ) {

        // 로그인 회원의 초대 수락 처리
        OrganizationInvitationAcceptanceInfo result =
                invitationService.acceptInvitation(
                        request.token(),
                        memberId
                );

        // 수락 결과 반환
        return ResponseEntity.ok(
                Map.of(
                        "message", "조직 가입이 완료되었습니다.",
                        "organizationId", result.getOrganizationId(),
                        "organizationName", result.getOrganizationName()
                )
        );
    }
}
