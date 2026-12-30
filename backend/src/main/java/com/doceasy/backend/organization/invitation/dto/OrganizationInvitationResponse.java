
package com.doceasy.backend.organization.invitation.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 조직 초대 목록 조회 응답 DTO
 */
@Getter
@Setter
@NoArgsConstructor
public class OrganizationInvitationResponse {

    // 초대 고유 번호
    private Long invitationId;

    // 초대받은 이메일
    private String email;

    // 초대 상태
    private String status;

    // 초대 만료 일시
    private LocalDateTime expiresAt;

    // 초대 생성 일시
    private LocalDateTime createdAt;
}
