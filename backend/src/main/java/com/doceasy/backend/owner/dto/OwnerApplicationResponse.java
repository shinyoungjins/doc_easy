
package com.doceasy.backend.owner.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class OwnerApplicationResponse {

    private Long applicationId;
    private String status;
    private String message;
}
