package com.doceasy.backend.member.domain;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;

@Getter
@Setter
@NoArgsConstructor
public class MemberRefreshToken {

    private Long refreshTokenId;

    private Long memberId;

    private String tokenHash;

    private OffsetDateTime expiresAt;

    private OffsetDateTime revokedAt;

    private OffsetDateTime createdAt;
}
