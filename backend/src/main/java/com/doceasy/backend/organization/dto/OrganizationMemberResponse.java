
package com.doceasy.backend.organization.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class OrganizationMemberResponse {

    private Long memberId;

    private String memberName;

    private String email;

    private String role;

    private String membershipStatus;

    private String memberStatus;

    private LocalDateTime joinedAt;
}
