
package com.doceasy.backend.organization.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class OrganizationResponse {

    private Long organizationId;

    private String organizationName;

    private String organizationType;

    private String role;

    private Long memberCount;
}
