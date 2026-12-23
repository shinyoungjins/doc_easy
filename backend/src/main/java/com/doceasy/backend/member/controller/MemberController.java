
package com.doceasy.backend.member.controller;

import com.doceasy.backend.member.dto.MemberLoginRequest;
import com.doceasy.backend.member.dto.MemberLoginResponse;
import com.doceasy.backend.member.dto.MemberSignupRequest;
import com.doceasy.backend.member.dto.MemberSignupResponse;
import com.doceasy.backend.member.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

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

}
