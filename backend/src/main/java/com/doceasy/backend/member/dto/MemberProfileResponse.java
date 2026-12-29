
package com.doceasy.backend.member.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MemberProfileResponse {

    private Long memberId;

    private String email;

    private String memberName;

    private String phone;

    private String status;

    private String systemRole;
}
