
package com.doceasy.backend.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OwnerApplicationRejectRequest(

        @NotBlank(message = "반려 사유를 입력해 주세요.")
        @Size(max = 2000, message = "반려 사유는 2000자 이하로 입력해 주세요.")
        String rejectionReason

) {
}
