
package com.doceasy.backend.member.mapper;

import com.doceasy.backend.member.dto.EmailVerificationInfo;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Param;

import java.time.OffsetDateTime;

@Mapper
public interface EmailVerificationMapper {

    // 인증번호 등록 및 재발송 시 정보 갱신
    @Insert("""
        INSERT INTO email_verification (
            email,
            verification_code_hash,
            expires_at,
            resend_available_at,
            failed_attempts,
            verified_at,
            created_at,
            updated_at
        )
        VALUES (
            #{email},
            #{verificationCodeHash},
            #{expiresAt},
            #{resendAvailableAt},
            0,
            NULL,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        ON CONFLICT (email)
        DO UPDATE SET
            verification_code_hash = EXCLUDED.verification_code_hash,
            expires_at = EXCLUDED.expires_at,
            resend_available_at = EXCLUDED.resend_available_at,
            failed_attempts = 0,
            verified_at = NULL,
            updated_at = CURRENT_TIMESTAMP
        """)
    int saveVerification(
            @Param("email") String email,
            @Param("verificationCodeHash") String verificationCodeHash,
            @Param("expiresAt") OffsetDateTime expiresAt,
            @Param("resendAvailableAt") OffsetDateTime resendAvailableAt
    );

    // 이메일 인증 정보 조회
    @Select("""
        SELECT
            email,
            verification_code_hash AS "verificationCodeHash",
            expires_at AS "expiresAt",
            resend_available_at AS "resendAvailableAt",
            failed_attempts AS "failedAttempts",
            verified_at AS "verifiedAt"
        FROM email_verification
        WHERE email = #{email}
        """)
    EmailVerificationInfo findByEmail(
            @Param("email") String email
    );

    // 인증 실패 횟수 증가
    @Update("""
        UPDATE email_verification
        SET
            failed_attempts = failed_attempts + 1,
            updated_at = CURRENT_TIMESTAMP
        WHERE email = #{email}
          AND verified_at IS NULL
          AND expires_at > CURRENT_TIMESTAMP
          AND failed_attempts < 5
        """)
    int increaseFailedAttempts(
            @Param("email") String email
    );

    // 이메일 인증 완료 처리
    @Update("""
        UPDATE email_verification
        SET
            verified_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE email = #{email}
          AND verified_at IS NULL
          AND expires_at > CURRENT_TIMESTAMP
          AND failed_attempts < 5
        """)
    int markVerified(
            @Param("email") String email
    );

    // 이메일 인증 완료 여부 확인
    @Select("""
        SELECT COUNT(*)
        FROM email_verification
        WHERE email = #{email}
          AND verified_at IS NOT NULL
          AND expires_at > CURRENT_TIMESTAMP
        """)
    int countVerifiedByEmail(
            @Param("email") String email
    );

    // 이메일 인증 정보 삭제
    @Delete("""
        DELETE FROM email_verification
        WHERE email = #{email}
        """)
    int deleteByEmail(
            @Param("email") String email
    );
}
