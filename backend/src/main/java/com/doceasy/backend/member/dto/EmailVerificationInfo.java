
package com.doceasy.backend.member.dto;

import java.time.OffsetDateTime;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EmailVerificationInfo {

    private String email;

    private String verificationCodeHash;

    private OffsetDateTime expiresAt;

    private OffsetDateTime resendAvailableAt;

    private Integer failedAttempts;

    private OffsetDateTime verifiedAt;
}
