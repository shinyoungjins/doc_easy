
package com.doceasy.backend.member.controller;

import com.doceasy.backend.common.security.RefreshTokenCookieProvider;
import com.doceasy.backend.member.dto.*;
import com.doceasy.backend.member.mapper.MemberMapper;
import com.doceasy.backend.member.service.MemberService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    private final RefreshTokenCookieProvider cookieProvider;

    private final MemberMapper memberMapper;

    // 회원가입
    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public MemberSignupResponse signup(
            @Valid @RequestBody MemberSignupRequest request
    ) {

        return memberService.signup(request);
    }

    // 로그인
    @PostMapping("/login")
    public ResponseEntity<MemberLoginResponse> login(
            @Valid @RequestBody MemberLoginRequest request
    ) {

        MemberLoginResponse response =
                memberService.login(request);

        ResponseCookie refreshCookie =
                cookieProvider.createCookie(
                        response.getRefreshToken()
                );

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.SET_COOKIE,
                        refreshCookie.toString()
                )
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "no-store"
                )
                .body(response);
    }

    // 로그인 사용자 정보 조회

    @GetMapping("/me")
    public ResponseEntity<MemberProfileResponse> me(
            @AuthenticationPrincipal Long memberId
    ) {

        MemberProfileResponse profile =
                memberMapper.findMemberProfileByMemberId(memberId);

        if (profile == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(profile);
    }


    // 회원정보 수정
    @PutMapping("/me")
    public ResponseEntity<MemberProfileResponse> updateMe(
            @AuthenticationPrincipal Long memberId,
            @Valid @RequestBody MemberProfileUpdateRequest request
    ) {

        MemberProfileResponse response =
                memberService.updateMemberProfile(memberId, request);

        return ResponseEntity.ok(response);
    }


    // Access Token 재발급
    @PostMapping("/refresh")
    public ResponseEntity<TokenRefreshResponse> refresh(

            @CookieValue(
                    name = RefreshTokenCookieProvider.COOKIE_NAME,
                    required = false
            ) String refreshToken
    ) {

        if (refreshToken == null || refreshToken.isBlank()) {

            return ResponseEntity.noContent()
                    .header(
                            HttpHeaders.CACHE_CONTROL,
                            "no-store"
                    )
                    .build();
        }

        MemberService.RefreshResult result =
                memberService.refresh(refreshToken);

        ResponseCookie cookie =
                cookieProvider.createCookie(
                        result.refreshToken()
                );

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.SET_COOKIE,
                        cookie.toString()
                )
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "no-store"
                )
                .body(
                        new TokenRefreshResponse(
                                "Bearer",
                                result.accessToken()
                        )
                );
    }

    // 로그아웃
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(

            @CookieValue(
                    name = RefreshTokenCookieProvider.COOKIE_NAME,
                    required = false
            ) String refreshToken
    ) {

        memberService.logout(refreshToken);

        ResponseCookie cookie =
                cookieProvider.deleteCookie();

        return ResponseEntity.noContent()
                .header(
                        HttpHeaders.SET_COOKIE,
                        cookie.toString()
                )
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "no-store"
                )
                .build();
    }

    // CSRF 토큰 발급 및 조회
    @GetMapping("/csrf")
    public ResponseEntity<Map<String, String>> csrf(
            CsrfToken csrfToken
    ) {

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "no-store"
                )
                .body(
                        Map.of(
                                "headerName",
                                csrfToken.getHeaderName(),
                                "token",
                                csrfToken.getToken()
                        )
                );
    }

    // 회원 탈퇴
    @PostMapping("/withdraw")
    public ResponseEntity<Void> withdraw(
            @AuthenticationPrincipal Long memberId,
            @Valid @RequestBody MemberWithdrawRequest request
    ) {

        memberService.withdrawMember(memberId, request);

        ResponseCookie cookie = cookieProvider.deleteCookie();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .build();
    }

}
