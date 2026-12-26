
package com.doceasy.backend.member.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MemberLoginResponse {

    private Long memberId;

    private String email;

    private String memberName;

    private String tokenType;

    private String accessToken;

    @JsonIgnore
    private String refreshToken;
}
