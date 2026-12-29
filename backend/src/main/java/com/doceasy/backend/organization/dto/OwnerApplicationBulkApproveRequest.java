
package com.doceasy.backend.organization.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record OwnerApplicationBulkApproveRequest(

        @NotEmpty(message = "승인할 신청을 선택해 주세요.")
        List<@NotNull Long> applicationIds

) {
}
