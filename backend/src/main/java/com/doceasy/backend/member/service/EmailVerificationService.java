
package com.doceasy.backend.member.service;

import com.doceasy.backend.common.email.EmailService;
import com.doceasy.backend.member.dto.EmailVerificationInfo;
import com.doceasy.backend.member.mapper.EmailVerificationMapper;
import com.doceasy.backend.member.mapper.MemberMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.OffsetDateTime;

@Service
@RequiredArgsConstructor
public class EmailVerificationService {

    private final EmailVerificationMapper emailVerificationMapper;
    private final MemberMapper memberMapper;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    private static final SecureRandom RANDOM = new SecureRandom();

    private static final int EXPIRE_MINUTES = 5;
    private static final int RESEND_SECONDS = 60;
    private static final int MAX_FAILED_ATTEMPTS = 5;

    // 인증번호 발송
    public void sendVerificationCode(String email) {

        email = email.trim();

        // 이미 가입된 이메일 확인
        if (memberMapper.countByEmail(email) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 가입된 이메일입니다."
            );
        }

        OffsetDateTime now = OffsetDateTime.now();

        // 기존 인증 정보 확인
        EmailVerificationInfo existing =
                emailVerificationMapper.findByEmail(email);

        // 재발송 제한 확인
        if (existing != null
                && existing.getResendAvailableAt() != null
                && existing.getResendAvailableAt().isAfter(now)) {

            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "인증번호는 60초 후 다시 요청할 수 있습니다."
            );
        }

        // 6자리 인증번호 생성
        String verificationCode = String.format(
                "%06d",
                RANDOM.nextInt(1_000_000)
        );

        // 인증번호 해시 처리
        String codeHash =
                passwordEncoder.encode(verificationCode);

        // 유효시간 및 재발송 가능 시간
        OffsetDateTime expiresAt =
                now.plusMinutes(EXPIRE_MINUTES);

        OffsetDateTime resendAvailableAt =
                now.plusSeconds(RESEND_SECONDS);

        // 이메일 발송
        emailService.sendVerificationCode(
                email,
                verificationCode
        );

        // 인증 정보 저장
        int result = emailVerificationMapper.saveVerification(
                email,
                codeHash,
                expiresAt,
                resendAvailableAt
        );

        if (result != 1) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "인증번호 저장에 실패했습니다."
            );
        }
    }

    // 인증번호 확인
    public void verifyCode(
            String email,
            String verificationCode
    ) {

        email = email.trim();

        if (verificationCode == null
                || !verificationCode.matches("\\d{6}")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "올바른 인증번호를 입력해 주세요."
            );
        }

        EmailVerificationInfo info =
                emailVerificationMapper.findByEmail(email);

        if (info == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "인증번호 발송 내역이 없습니다."
            );
        }

        // 이미 인증된 이메일인지 확인
        if (info.getVerifiedAt() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 인증이 완료된 이메일입니다."
            );
        }

        // 만료 여부 확인
        if (info.getExpiresAt() == null
                || !info.getExpiresAt().isAfter(OffsetDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "인증번호가 만료되었습니다. 다시 발급받아 주세요."
            );
        }

        // 실패 횟수 확인
        if (info.getFailedAttempts() >= MAX_FAILED_ATTEMPTS) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "인증번호 입력 횟수를 초과했습니다. 다시 발급받아 주세요."
            );
        }

        // 인증번호 비교
        boolean matched = passwordEncoder.matches(
                verificationCode,
                info.getVerificationCodeHash()
        );

        if (!matched) {

            emailVerificationMapper.increaseFailedAttempts(email);

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "인증번호가 일치하지 않습니다."
            );
        }

        // 인증 완료 처리
        int result =
                emailVerificationMapper.markVerified(email);

        if (result != 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "인증 처리에 실패했습니다. 다시 시도해 주세요."
            );
        }
    }

    // 이메일 인증 완료 여부
    public boolean isVerified(String email) {

        return emailVerificationMapper.countVerifiedByEmail(
                email.trim()
        ) > 0;
    }

    // 인증 정보 삭제
    public void deleteVerification(String email) {

        emailVerificationMapper.deleteByEmail(email);
    }
}
