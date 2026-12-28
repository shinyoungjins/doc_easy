
package com.doceasy.backend.member.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MemberProfileUpdateRequest {

    @NotBlank(message = "이름을 입력해 주세요.")
    @Size(max = 50, message = "이름은 50자 이하여야 합니다.")
    private String memberName;

    @Size(max = 30, message = "휴대폰 번호가 너무 깁니다.")
    private String phone;
}
