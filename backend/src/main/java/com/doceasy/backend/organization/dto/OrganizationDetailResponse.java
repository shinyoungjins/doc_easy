package com.doceasy.backend.organization.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class OrganizationDetailResponse {

    private Long organizationId;
    private String organizationName;
    private String organizationType;
    private String businessNumber;
    private String representativeName;
    private String contactEmail;
    private String status;
    private Long memberCount;
}