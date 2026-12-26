
package com.doceasy.backend.member.controller;

import com.doceasy.backend.member.dto.MemberLoginRequest;
import com.doceasy.backend.member.dto.MemberLoginResponse;
import com.doceasy.backend.member.dto.MemberSignupRequest;
import com.doceasy.backend.member.dto.MemberSignupResponse;
import com.doceasy.backend.member.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public MemberSignupResponse signup(
            @Valid @RequestBody MemberSignupRequest request) {

        return memberService.signup(request);
    }


    @PostMapping("/login")
    public MemberLoginResponse login(
            @Valid @RequestBody MemberLoginRequest request) {

        return memberService.login(request);
    }

    @GetMapping("/me")
    public Map<String, Object> me(
            @AuthenticationPrincipal Long memberId) {

        return Map.of("memberId", memberId);
    }
}
