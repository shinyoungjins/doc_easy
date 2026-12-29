
package com.doceasy.backend.organization.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class OwnerApplicationDetailResponse {

    private Long applicationId;
    private Long memberId;
    private String email;
    private String memberName;
    private String organizationName;
    private String organizationType;
    private String businessNumber;
    private String representativeName;
    private String contactEmail;
    private String applicationReason;
    private String status;
    private Long reviewedBy;
    private LocalDateTime reviewedAt;
    private String rejectionReason;
    private LocalDateTime appliedAt;
}
