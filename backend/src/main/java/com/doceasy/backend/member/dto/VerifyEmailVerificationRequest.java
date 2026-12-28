
package com.doceasy.backend.member.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record VerifyEmailVerificationRequest(

        @NotBlank(message = "이메일을 입력해 주세요.")
        @Email(message = "올바른 이메일 형식이 아닙니다.")
        @Size(max = 255)
        String email,

        @NotBlank(message = "인증번호를 입력해 주세요.")
        @Pattern(
                regexp = "\\d{6}",
                message = "인증번호는 6자리 숫자입니다."
        )
        String verificationCode

) {
}
