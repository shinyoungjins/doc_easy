
package com.doceasy.backend.member.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MemberWithdrawRequest {

    @NotBlank(message = "비밀번호를 입력해 주세요.")
    @Size(max = 50, message = "비밀번호를 확인해 주세요.")
    private String password;
}
