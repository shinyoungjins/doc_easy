
package com.doceasy.backend.member.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MemberLoginInfo {

    private Long memberId;
    private String email;
    private String memberName;
    private String status;
    private String passwordHash;
    private String systemRole;
}
