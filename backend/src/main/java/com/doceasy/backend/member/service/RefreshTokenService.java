
package com.doceasy.backend.member.service;

import com.doceasy.backend.common.security.JwtProvider;
import com.doceasy.backend.member.domain.MemberRefreshToken;
import com.doceasy.backend.member.mapper.MemberRefreshTokenMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final JwtProvider jwtProvider;

    private final MemberRefreshTokenMapper refreshTokenMapper;

    // Refresh Token 발급 및 DB 저장
    @Transactional
    public String issueToken(Long memberId) {

        String refreshToken =
                jwtProvider.generateRefreshToken(memberId);

        String tokenHash =
                hashToken(refreshToken);

        OffsetDateTime expiresAt =
                jwtProvider.getExpiration(refreshToken)
                        .atOffset(ZoneOffset.UTC);

        refreshTokenMapper.insertRefreshToken(
                memberId,
                tokenHash,
                expiresAt
        );

        return refreshToken;
    }

    // 기존 Refresh Token 검증 및 교체
    @Transactional
    public String rotateToken(String refreshToken) {

        if (refreshToken == null ||
                !jwtProvider.validateRefreshToken(refreshToken)) {

            throw invalidToken();
        }

        String tokenHash = hashToken(refreshToken);

        MemberRefreshToken savedToken =
                refreshTokenMapper.findActiveToken(tokenHash);

        if (savedToken == null) {
            throw invalidToken();
        }

        Long memberId =
                jwtProvider.getMemberId(refreshToken);

        if (!memberId.equals(savedToken.getMemberId())) {
            throw invalidToken();
        }

        int updated =
                refreshTokenMapper.revokeToken(tokenHash);

        if (updated != 1) {
            throw invalidToken();
        }

        return issueToken(memberId);
    }

    // 특정 Refresh Token 폐기
    @Transactional
    public void revokeToken(String refreshToken) {

        if (refreshToken == null || refreshToken.isBlank()) {
            return;
        }

        refreshTokenMapper.revokeToken(
                hashToken(refreshToken)
        );
    }

    // 회원의 모든 Refresh Token 폐기
    @Transactional
    public void revokeAllTokens(Long memberId) {

        refreshTokenMapper.revokeAllByMemberId(memberId);
    }

    // SHA-256 해시 변환
    private String hashToken(String token) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException e) {

            throw new IllegalStateException(
                    "토큰 해시 생성에 실패했습니다.",
                    e
            );
        }
    }

    // 유효하지 않은 토큰 예외
    private ResponseStatusException invalidToken() {

        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "유효하지 않은 Refresh Token입니다."
        );
    }
}
