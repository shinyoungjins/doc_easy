package com.doceasy.backend.member.service;

import com.doceasy.backend.common.security.JwtProvider;
import com.doceasy.backend.member.dto.*;
import com.doceasy.backend.member.mapper.MemberMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberMapper memberMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;

    @Transactional
    public MemberSignupResponse signup(MemberSignupRequest request) {

        // 이메일 중복 확인
        if (memberMapper.countByEmail(request.getEmail()) > 0) {
            throw new IllegalArgumentException("이미 가입된 이메일입니다.");
        }

        // 비밀번호 암호화
        String encodedPassword =
                passwordEncoder.encode(request.getPassword());

        // 회원 기본 정보 저장
        Long memberId = memberMapper.insertMember(
                request.getEmail(),
                request.getMemberName(),
                request.getPhone()
        );

        // 로그인 인증 정보 저장
        memberMapper.insertMemberAuth(
                memberId,
                request.getEmail(),
                encodedPassword
        );

        return new MemberSignupResponse(
                memberId,
                request.getEmail(),
                request.getMemberName(),
                "회원가입이 완료되었습니다."
        );
    }


    @Transactional(readOnly = true)
    public MemberLoginResponse login(MemberLoginRequest request) {

        // 회원 조회
        MemberLoginInfo member =
                memberMapper.findLoginInfoByEmail(request.getEmail());

        // 회원 정보가 없거나 비밀번호가 틀린 경우
        if (member == null ||
                !passwordEncoder.matches(
                        request.getPassword(),
                        member.getPasswordHash()
                )) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "이메일 또는 비밀번호가 올바르지 않습니다."
            );
        }

        // 정지 또는 비활성 회원 확인
        if (!"ACTIVE".equals(member.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "이용할 수 없는 계정입니다."
            );
        }

        // JWT 발급
        String accessToken = jwtProvider.generateAccessToken(
                member.getMemberId(),
                member.getEmail()
        );

        String refreshToken = jwtProvider.generateRefreshToken(
                member.getMemberId()
        );

        return new MemberLoginResponse(
                member.getMemberId(),
                member.getEmail(),
                member.getMemberName(),
                "Bearer",
                accessToken,
                refreshToken
        );
    }

}
