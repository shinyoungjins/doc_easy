
package com.doceasy.backend.common.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtProvider {

    private final SecretKey jwtSecretKey;

    @Value("${jwt.access-token-expiration}")
    private long accessTokenExpiration;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;

    private static final String ACCESS = "ACCESS";
    private static final String REFRESH = "REFRESH";

    // Access Token 발급
    public String generateAccessToken(
            Long memberId,
            String email,
            String systemRole
    ) {

        Instant now = Instant.now();

        return Jwts.builder()
                .subject(memberId.toString())
                .claim("email", email)
                .claim("systemRole", systemRole)
                .claim("type", ACCESS)
                .issuedAt(Date.from(now))
                .expiration(Date.from(
                        now.plusMillis(accessTokenExpiration)
                ))
                .signWith(jwtSecretKey)
                .compact();
    }

    // Refresh Token 발급
    public String generateRefreshToken(Long memberId) {

        Instant now = Instant.now();

        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .subject(memberId.toString())
                .claim("type", REFRESH)
                .issuedAt(Date.from(now))
                .expiration(Date.from(
                        now.plusMillis(refreshTokenExpiration)
                ))
                .signWith(jwtSecretKey)
                .compact();
    }

    // JWT 정보 추출 및 서명, 만료 시간 검증
    private Claims parseClaims(String token) {

        return Jwts.parser()
                .verifyWith(jwtSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // JWT 기본 유효성 검증
    public boolean validateToken(String token) {

        try {
            parseClaims(token);
            return true;

        } catch (Exception e) {
            log.debug("JWT 검증 실패: {}",
                    e.getClass().getSimpleName());
            return false;
        }
    }

    // Access Token 검증
    public boolean validateAccessToken(String token) {

        return validateTokenType(token, ACCESS);
    }

    // Refresh Token 검증
    public boolean validateRefreshToken(String token) {

        return validateTokenType(token, REFRESH);
    }

    // 토큰 종류 검증
    private boolean validateTokenType(
            String token, String expectedType) {

        try {
            Claims claims = parseClaims(token);

            return expectedType.equals(
                    claims.get("type", String.class)
            );

        } catch (Exception e) {
            log.debug("JWT 검증 실패: {}",
                    e.getClass().getSimpleName());
            return false;
        }
    }

    // JWT에서 회원번호 추출
    public Long getMemberId(String token) {

        return Long.valueOf(
                parseClaims(token).getSubject()
        );
    }

    // JWT에서 시스템 권한 추출
    public String getSystemRole(String token) {

        return parseClaims(token)
                .get("systemRole", String.class);
    }

    // JWT 만료 시간 조회
    public Instant getExpiration(String token) {

        return parseClaims(token)
                .getExpiration()
                .toInstant();
    }
}
