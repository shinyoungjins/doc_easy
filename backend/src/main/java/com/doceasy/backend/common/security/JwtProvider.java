package com.doceasy.backend.common.security;

import io.jsonwebtoken.Jwts;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;

@Component
@RequiredArgsConstructor
public class JwtProvider {

    private final SecretKey jwtSecretKey;

    @Value("${jwt.access-token-expiration}")
    private long accessTokenExpiration;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;

    // Access Token 발급
    public String generateAccessToken(Long memberId, String email) {

        Instant now = Instant.now();

        return Jwts.builder()
                .subject(memberId.toString())
                .claim("email", email)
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
                .subject(memberId.toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(
                        now.plusMillis(refreshTokenExpiration)
                ))
                .signWith(jwtSecretKey)
                .compact();
    }


    // JWT 토큰 검증
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(jwtSecretKey)
                    .build()
                    .parseSignedClaims(token);

            return true;

        } catch (Exception e) {
            return false;
        }
    }

    // JWT에서 회원번호 추출
    public Long getMemberId(String token) {
        return Long.valueOf(
                Jwts.parser()
                        .verifyWith(jwtSecretKey)
                        .build()
                        .parseSignedClaims(token)
                        .getPayload()
                        .getSubject()
        );
    }

}
