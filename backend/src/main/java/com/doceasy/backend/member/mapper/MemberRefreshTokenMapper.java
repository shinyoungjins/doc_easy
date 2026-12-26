
package com.doceasy.backend.member.mapper;

import com.doceasy.backend.member.domain.MemberRefreshToken;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.OffsetDateTime;

@Mapper
public interface MemberRefreshTokenMapper {

    // Refresh Token 저장
    @Insert("""
        INSERT INTO member_refresh_token (
            member_id,
            token_hash,
            expires_at
        )
        VALUES (
            #{memberId},
            #{tokenHash},
            #{expiresAt}
        )
        """)
    int insertRefreshToken(
            @Param("memberId") Long memberId,
            @Param("tokenHash") String tokenHash,
            @Param("expiresAt") OffsetDateTime expiresAt
    );

    // 유효한 Refresh Token 조회 및 행 잠금
    @Select("""
        SELECT
            refresh_token_id AS "refreshTokenId",
            member_id AS "memberId",
            token_hash AS "tokenHash",
            expires_at AS "expiresAt",
            revoked_at AS "revokedAt",
            created_at AS "createdAt"
        FROM member_refresh_token
        WHERE token_hash = #{tokenHash}
          AND revoked_at IS NULL
          AND expires_at > CURRENT_TIMESTAMP
        FOR UPDATE
        """)
    MemberRefreshToken findActiveToken(
            @Param("tokenHash") String tokenHash
    );

    // Refresh Token 폐기
    @Update("""
        UPDATE member_refresh_token
        SET revoked_at = CURRENT_TIMESTAMP
        WHERE token_hash = #{tokenHash}
          AND revoked_at IS NULL
        """)
    int revokeToken(
            @Param("tokenHash") String tokenHash
    );

    // 회원의 전체 Refresh Token 폐기
    @Update("""
        UPDATE member_refresh_token
        SET revoked_at = CURRENT_TIMESTAMP
        WHERE member_id = #{memberId}
          AND revoked_at IS NULL
        """)
    int revokeAllByMemberId(
            @Param("memberId") Long memberId
    );
}
