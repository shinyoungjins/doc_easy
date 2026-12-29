
package com.doceasy.backend.organization.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class OwnerApplicationResponse {

    private Long applicationId;
    private Long memberId;
    private String email;
    private String memberName;
    private String organizationName;
    private String organizationType;
    private String status;
    private LocalDateTime appliedAt;
}
