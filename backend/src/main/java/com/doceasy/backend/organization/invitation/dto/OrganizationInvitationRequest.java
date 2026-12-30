
package com.doceasy.backend.organization.invitation.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * 조직 회원 초대 요청 DTO
 */
public record OrganizationInvitationRequest(

        // 초대할 회원의 이메일
        @NotBlank(message = "초대할 이메일을 입력해 주세요.")
        @Email(message = "올바른 이메일 형식이 아닙니다.")
        @Size(max = 255, message = "이메일은 255자 이하여야 합니다.")
        String email

) {
}
