
package com.doceasy.backend.common.email;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    // 일반 이메일 발송
    public void sendEmail(
            String to,
            String subject,
            String content
    ) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(content);

        mailSender.send(message);
    }

    // 이메일 인증번호 발송
    public void sendVerificationCode(
            String to,
            String verificationCode
    ) {

        String subject = "[doc_easy] 이메일 인증번호 안내";

        String content =
                "안녕하세요. doc_easy입니다.\n\n" +
                        "이메일 인증번호를 안내해 드립니다.\n\n" +
                        "인증번호: " + verificationCode + "\n\n" +
                        "인증번호는 5분간 유효합니다.\n" +
                        "본인이 요청하지 않았다면 이 메일을 무시해 주세요.\n\n" +
                        "감사합니다.\n" +
                        "doc_easy";

        sendEmail(to, subject, content);
    }
}
