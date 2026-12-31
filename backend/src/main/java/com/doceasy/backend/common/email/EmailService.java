package com.doceasy.backend.common.email;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/**
 * 공통 이메일 발송 서비스
 *
 * 이메일 인증 및 조직 초대 이메일 발송 담당
 */
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;


    // =====================================================
    // 1. 일반 이메일 발송
    // =====================================================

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


    // =====================================================
    // 2. 이메일 인증번호 발송
    // HTML 형식의 브랜드 이메일 템플릿 적용
    // =====================================================

    public void sendVerificationCode(
            String to,
            String verificationCode
    ) {

        try {

            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(
                    message,
                    false,
                    "UTF-8"
            );

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("[doco] 이메일 인증번호 안내");

            String htmlContent = """
                    <!DOCTYPE html>
                    <html lang="ko">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport"
                              content="width=device-width, initial-scale=1.0">
                        <title>doco 이메일 인증</title>
                    </head>

                    <body style="
                        margin: 0;
                        padding: 40px 15px;
                        background-color: #f8fafc;
                        font-family: Arial, 'Malgun Gothic', sans-serif;
                    ">

                        <div style="
                            max-width: 520px;
                            margin: 0 auto;
                            padding: 40px 30px;
                            background-color: #ffffff;
                            border: 1px solid #e2e8f0;
                            border-radius: 16px;
                            text-align: center;
                        ">

                            <h1 style="
                                margin: 0 0 12px;
                                color: #2563eb;
                                font-size: 28px;
                                font-weight: 700;
                            ">
                                doco
                            </h1>

                            <h2 style="
                                margin: 0 0 18px;
                                color: #0f172a;
                                font-size: 22px;
                            ">
                                이메일 인증 안내
                            </h2>

                            <p style="
                                margin: 0;
                                color: #64748b;
                                font-size: 15px;
                                line-height: 1.8;
                            ">
                                안녕하세요.<br>
                                doco 서비스 이용을 위해 이메일 인증이 필요합니다.<br>
                                아래 인증번호를 입력해 주세요.
                            </p>

                            <div style="
                                margin: 32px 0 24px;
                                padding: 24px 16px;
                                background-color: #eff6ff;
                                border: 1px solid #dbeafe;
                                border-radius: 12px;
                            ">
                                <p style="
                                    margin: 0 0 10px;
                                    color: #64748b;
                                    font-size: 13px;
                                    font-weight: 600;
                                    letter-spacing: 1px;
                                ">
                                    EMAIL VERIFICATION CODE
                                </p>

                                <p style="
                                    margin: 0;
                                    color: #1d4ed8;
                                    font-size: 34px;
                                    font-weight: 700;
                                    letter-spacing: 8px;
                                ">
                                    %s
                                </p>
                            </div>

                            <p style="
                                margin: 0;
                                color: #64748b;
                                font-size: 13px;
                                line-height: 1.7;
                            ">
                                인증번호는 발송 시점부터 <strong>5분간</strong> 유효합니다.<br>
                                유효시간이 지난 경우 인증번호를 다시 요청해 주세요.
                            </p>

                            <hr style="
                                margin: 30px 0;
                                border: none;
                                border-top: 1px solid #e2e8f0;
                            ">

                            <p style="
                                margin: 0;
                                color: #94a3b8;
                                font-size: 12px;
                                line-height: 1.7;
                            ">
                                본인이 요청하지 않은 인증 메일이라면<br>
                                별도의 조치 없이 이 메일을 무시하셔도 됩니다.
                            </p>

                            <p style="
                                margin: 22px 0 0;
                                color: #64748b;
                                font-size: 13px;
                                font-weight: 600;
                            ">
                                doco
                            </p>

                        </div>

                    </body>
                    </html>
                    """.formatted(escapeHtml(verificationCode));

            helper.setText(htmlContent, true);

            mailSender.send(message);

        } catch (MessagingException exception) {

            throw new IllegalStateException(
                    "이메일 인증번호 발송에 실패했습니다.",
                    exception
            );
        }
    }


    // =====================================================
    // 3. 조직 초대 이메일 발송
    // HTML 형식의 클릭 가능한 초대 버튼 제공
    // =====================================================

    public void sendOrganizationInvitation(
            String to,
            String invitationUrl,
            int expireDays
    ) {

        try {

            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(
                    message,
                    false,
                    "UTF-8"
            );

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("[doco] 조직 초대 안내");

            String htmlContent = """
                    <!DOCTYPE html>
                    <html lang="ko">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport"
                              content="width=device-width, initial-scale=1.0">
                    </head>

                    <body style="
                        margin: 0;
                        padding: 40px 15px;
                        background-color: #f8fafc;
                        font-family: Arial, sans-serif;
                    ">

                        <div style="
                            max-width: 520px;
                            margin: 0 auto;
                            padding: 40px 30px;
                            background-color: #ffffff;
                            border: 1px solid #e2e8f0;
                            border-radius: 16px;
                            text-align: center;
                        ">

                            <h1 style="
                                margin-bottom: 12px;
                                color: #2563eb;
                                font-size: 28px;
                            ">
                                doco
                            </h1>

                            <h2 style="
                                color: #0f172a;
                                font-size: 22px;
                            ">
                                조직 초대 안내
                            </h2>

                            <p style="
                                color: #64748b;
                                font-size: 15px;
                                line-height: 1.8;
                            ">
                                안녕하세요.<br>
                                doco 조직에 초대되었습니다.<br>
                                아래 버튼을 눌러 초대를 확인해 주세요.
                            </p>

                            <div style="margin: 35px 0;">

                                <a href="%s"
                                   style="
                                       display: inline-block;
                                       padding: 15px 35px;
                                       background-color: #2563eb;
                                       color: #ffffff;
                                       text-decoration: none;
                                       font-size: 15px;
                                       font-weight: bold;
                                       border-radius: 9px;
                                   ">
                                    조직 초대 수락하기
                                </a>

                            </div>

                            <p style="
                                color: #94a3b8;
                                font-size: 13px;
                                line-height: 1.7;
                            ">
                                초대 링크는 발송일로부터 %d일간 유효합니다.
                            </p>

                            <hr style="
                                margin: 30px 0;
                                border: none;
                                border-top: 1px solid #e2e8f0;
                            ">

                            <p style="
                                color: #94a3b8;
                                font-size: 12px;
                                line-height: 1.7;
                            ">
                                버튼이 작동하지 않는 경우<br>
                                아래 주소를 복사하여 브라우저에 입력해 주세요.
                            </p>

                            <p style="
                                color: #2563eb;
                                font-size: 12px;
                                word-break: break-all;
                            ">
                                <a href="%s">%s</a>
                            </p>

                            <p style="
                                margin-top: 30px;
                                color: #94a3b8;
                                font-size: 12px;
                            ">
                                본인이 요청하지 않은 초대라면
                                이 메일을 무시하셔도 됩니다.
                            </p>

                            <p style="
                                color: #64748b;
                                font-size: 13px;
                            ">
                                doco
                            </p>

                        </div>

                    </body>
                    </html>
                    """.formatted(
                    invitationUrl,
                    expireDays,
                    invitationUrl,
                    invitationUrl
            );

            // HTML 이메일 발송
            helper.setText(htmlContent, true);

            mailSender.send(message);

        } catch (MessagingException exception) {

            throw new IllegalStateException(
                    "조직 초대 이메일 발송에 실패했습니다.",
                    exception
            );
        }
    }


    // =====================================================
    // 4. HTML 특수문자 이스케이프
    // =====================================================

    private String escapeHtml(String value) {

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
