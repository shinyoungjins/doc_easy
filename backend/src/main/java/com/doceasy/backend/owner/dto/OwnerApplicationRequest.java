
package com.doceasy.backend.owner.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record OwnerApplicationRequest(

        @NotBlank(message = "조직명을 입력해 주세요.")
        @Size(max = 150, message = "조직명은 150자 이하로 입력해 주세요.")
        String organizationName,

        @NotBlank(message = "조직 유형을 선택해 주세요.")
        @Pattern(
                regexp = "COMPANY|PERSONAL",
                message = "올바른 조직 유형을 선택해 주세요."
        )
        String organizationType,

        @Size(max = 20, message = "사업자등록번호는 20자 이하로 입력해 주세요.")
        String businessNumber,

        @Size(max = 100, message = "대표자명은 100자 이하로 입력해 주세요.")
        String representativeName,

        @Email(message = "정상적인 이메일이 아닙니다.")
        @Size(max = 255, message = "이메일은 255자 이하로 입력해 주세요.")
        String contactEmail,

        @Size(max = 2000, message = "신청 사유는 2000자 이하로 입력해 주세요.")
        String applicationReason

) {
}
