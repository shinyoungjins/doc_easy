
package com.doceasy.backend.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OrganizationUpdateRequest(

        @NotBlank(message = "워크스페이스 이름을 입력해 주세요.")
        @Size(max = 150, message = "워크스페이스 이름은 150자 이하로 입력해 주세요.")
        String organizationName,

        @Size(max = 500, message = "설명은 500자 이하로 입력해 주세요.")
        String description

) {
}
