
package com.doceasy.backend.member.controller;

import com.doceasy.backend.member.dto.SendEmailVerificationRequest;
import com.doceasy.backend.member.dto.VerifyEmailVerificationRequest;
import com.doceasy.backend.member.service.EmailVerificationService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/members/email")
@RequiredArgsConstructor
public class EmailVerificationController {

    private final EmailVerificationService emailVerificationService;

    // 이메일 인증번호 발송
    @PostMapping("/send")
    public ResponseEntity<Map<String, String>> sendVerificationCode(
            @Valid @RequestBody SendEmailVerificationRequest request
    ) {

        emailVerificationService.sendVerificationCode(
                request.email()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "인증번호가 이메일로 발송되었습니다."
                )
        );
    }

    // 이메일 인증번호 확인
    @PostMapping("/verify")
    public ResponseEntity<Map<String, String>> verifyCode(
            @Valid @RequestBody VerifyEmailVerificationRequest request
    ) {

        emailVerificationService.verifyCode(
                request.email(),
                request.verificationCode()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "이메일 인증이 완료되었습니다."
                )
        );
    }
}
