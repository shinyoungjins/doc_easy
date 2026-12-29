
package com.doceasy.backend.owner.controller;

import com.doceasy.backend.owner.dto.OwnerApplicationRequest;
import com.doceasy.backend.owner.dto.OwnerApplicationResponse;
import com.doceasy.backend.owner.service.OwnerApplicationService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/owner/applications")
@RequiredArgsConstructor
public class OwnerApplicationController {

    private final OwnerApplicationService ownerApplicationService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OwnerApplicationResponse apply(
            @AuthenticationPrincipal Long memberId,
            @Valid @RequestBody OwnerApplicationRequest request
    ) {

        return ownerApplicationService.apply(
                memberId,
                request
        );
    }
}
