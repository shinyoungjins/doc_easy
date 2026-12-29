
package com.doceasy.backend.organization.controller;

import com.doceasy.backend.organization.dto.OrganizationResponse;
import com.doceasy.backend.organization.service.OrganizationService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organizations")
@RequiredArgsConstructor
public class OrganizationController {

    private final OrganizationService organizationService;

    @GetMapping("/my")
    public ResponseEntity<List<OrganizationResponse>> getMyOrganizations(
            @AuthenticationPrincipal Long memberId
    ) {

        return ResponseEntity.ok(
                organizationService.getMyOrganizations(memberId)
        );
    }
}
