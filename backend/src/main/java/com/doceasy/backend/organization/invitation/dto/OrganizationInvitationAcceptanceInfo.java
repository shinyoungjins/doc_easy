
package com.doceasy.backend.organization.invitation.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 조직 초대 수락 내부 처리 DTO
 *
 * 초대 정보 조회 및 조직 가입 결과 전달에 사용한다.
 */
@Getter
@Setter
@NoArgsConstructor
public class OrganizationInvitationAcceptanceInfo {

    // 초대 고유 번호
    private Long invitationId;

    // 조직 ID
    private Long organizationId;

    // 초대받은 회원 이메일
    private String email;

    // 초대 상태
    private String status;

    // 초대 만료 일시
    private LocalDateTime expiresAt;

    // 조직명
    private String organizationName;
}
