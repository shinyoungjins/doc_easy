
package com.doceasy.backend.organization.invitation.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * 조직 초대 수락 요청 DTO
 *
 * 이메일로 전달받은 초대 토큰을 수신한다.
 */
public record OrganizationInvitationAcceptRequest(

        // 초대 이메일 링크에 포함된 원본 토큰
        @NotBlank(message = "초대 토큰이 필요합니다.")
        String token

) {
}
