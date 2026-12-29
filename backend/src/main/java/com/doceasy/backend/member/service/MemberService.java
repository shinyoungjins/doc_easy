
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

    private final RefreshTokenService refreshTokenService;
    private final EmailVerificationService emailVerificationService;

    // 회원가입
    @Transactional
    public MemberSignupResponse signup(MemberSignupRequest request) {

        String email = request.getEmail().trim();

        if (memberMapper.countByEmail(email) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 가입된 이메일입니다."
            );
        }

        if (!emailVerificationService.isVerified(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "이메일 인증을 먼저 완료해 주세요."
            );
        }

        String encodedPassword =
                passwordEncoder.encode(request.getPassword());

        Long memberId = memberMapper.insertMember(
                email,
                request.getMemberName(),
                request.getPhone()
        );

        memberMapper.insertMemberAuth(
                memberId,
                email,
                encodedPassword
        );

        emailVerificationService.deleteVerification(email);

        return new MemberSignupResponse(
                memberId,
                email,
                request.getMemberName(),
                "회원가입이 완료되었습니다."
        );
    }

    // 로그인
    @Transactional
    public MemberLoginResponse login(MemberLoginRequest request) {

        MemberLoginInfo member =
                memberMapper.findLoginInfoByEmail(
                        request.getEmail()
                );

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

        if (!"ACTIVE".equals(member.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "사용할 수 없는 계정입니다."
            );
        }

        String systemRole = member.getSystemRole();

        if (!"USER".equals(systemRole)
                && !"ADMIN".equals(systemRole)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "유효하지 않은 회원 권한입니다."
            );
        }

        String accessToken =
                jwtProvider.generateAccessToken(
                        member.getMemberId(),
                        member.getEmail(),
                        systemRole
                );

        String refreshToken =
                refreshTokenService.issueToken(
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

    // Refresh Token 재발급 결과
    public record RefreshResult(
            String accessToken,
            String refreshToken
    ) {
    }

    // Refresh Token 재발급
    @Transactional
    public RefreshResult refresh(String refreshToken) {

        if (refreshToken == null ||
                !jwtProvider.validateRefreshToken(refreshToken)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "유효하지 않은 Refresh Token입니다."
            );
        }

        Long memberId =
                jwtProvider.getMemberId(refreshToken);

        String email =
                memberMapper.findActiveEmailByMemberId(memberId);

        if (email == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "사용할 수 없는 계정입니다."
            );
        }

        String systemRole =
                memberMapper.findActiveSystemRoleByMemberId(memberId);

        if (!"USER".equals(systemRole)
                && !"ADMIN".equals(systemRole)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "유효하지 않은 회원 권한입니다."
            );
        }

        String newRefreshToken =
                refreshTokenService.rotateToken(refreshToken);

        String newAccessToken =
                jwtProvider.generateAccessToken(
                        memberId,
                        email,
                        systemRole
                );

        return new RefreshResult(
                newAccessToken,
                newRefreshToken
        );
    }

    // 로그아웃
    @Transactional
    public void logout(String refreshToken) {

        if (refreshToken == null || refreshToken.isBlank()) {
            return;
        }

        refreshTokenService.revokeToken(refreshToken);
    }

    // 회원정보 수정
    @Transactional
    public MemberProfileResponse updateMemberProfile(
            Long memberId,
            MemberProfileUpdateRequest request
    ) {

        int updatedCount = memberMapper.updateMemberProfile(
                memberId,
                request.getMemberName().trim(),
                request.getPhone()
        );

        if (updatedCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "회원정보를 찾을 수 없습니다."
            );
        }

        return memberMapper.findMemberProfileByMemberId(memberId);
    }

    // 회원 탈퇴
    @Transactional
    public void withdrawMember(
            Long memberId,
            MemberWithdrawRequest request
    ) {

        String passwordHash =
                memberMapper.findPasswordHashByMemberId(memberId);

        if (passwordHash == null ||
                !passwordEncoder.matches(
                        request.getPassword(),
                        passwordHash
                )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "비밀번호가 일치하지 않습니다."
            );
        }

        int updatedCount =
                memberMapper.withdrawMember(memberId);

        if (updatedCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "탈퇴할 회원을 찾을 수 없습니다."
            );
        }

        refreshTokenService.revokeAllTokens(memberId);
    }
}
