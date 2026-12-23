package com.doceasy.backend.member.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MemberSignupResponse {

    private Long memberId;
    private String email;
    private String memberName;
    private String message;
}
