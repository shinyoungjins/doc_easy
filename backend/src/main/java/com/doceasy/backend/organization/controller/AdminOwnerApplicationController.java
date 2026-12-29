
package com.doceasy.backend.organization.controller;

import com.doceasy.backend.organization.dto.OwnerApplicationBulkApproveRequest;
import com.doceasy.backend.organization.dto.OwnerApplicationDetailResponse;
import com.doceasy.backend.organization.dto.OwnerApplicationRejectRequest;
import com.doceasy.backend.organization.dto.OwnerApplicationResponse;
import com.doceasy.backend.organization.service.AdminOwnerApplicationService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/owner-applications")
@RequiredArgsConstructor
public class AdminOwnerApplicationController {

    private final AdminOwnerApplicationService adminOwnerApplicationService;

    // 신청 목록 조회
    @GetMapping
    public ResponseEntity<List<OwnerApplicationResponse>> getApplications() {

        return ResponseEntity.ok(
                adminOwnerApplicationService.getApplications()
        );
    }

    // 신청 상세 조회
    @GetMapping("/{applicationId}")
    public ResponseEntity<OwnerApplicationDetailResponse> getApplication(
            @PathVariable Long applicationId
    ) {

        return ResponseEntity.ok(
                adminOwnerApplicationService.getApplication(applicationId)
        );
    }

    // 개별 승인
    @PostMapping("/{applicationId}/approve")
    public ResponseEntity<Map<String, String>> approve(
            @PathVariable Long applicationId,
            @AuthenticationPrincipal Long adminMemberId
    ) {

        adminOwnerApplicationService.approve(
                applicationId,
                adminMemberId
        );

        return ResponseEntity.ok(
                Map.of("message", "OWNER 신청이 승인되었습니다.")
        );
    }

    // 개별 반려
    @PostMapping("/{applicationId}/reject")
    public ResponseEntity<Map<String, String>> reject(
            @PathVariable Long applicationId,
            @AuthenticationPrincipal Long adminMemberId,
            @Valid @RequestBody OwnerApplicationRejectRequest request
    ) {

        adminOwnerApplicationService.reject(
                applicationId,
                adminMemberId,
                request.rejectionReason()
        );

        return ResponseEntity.ok(
                Map.of("message", "OWNER 신청이 반려되었습니다.")
        );
    }

    // 선택 항목 일괄 승인
    @PostMapping("/bulk-approve")
    public ResponseEntity<Map<String, Object>> bulkApprove(
            @Valid @RequestBody OwnerApplicationBulkApproveRequest request,
            @AuthenticationPrincipal Long adminMemberId
    ) {

        int approvedCount =
                adminOwnerApplicationService.bulkApprove(
                        request.applicationIds(),
                        adminMemberId
                );

        return ResponseEntity.ok(
                Map.of(
                        "message", "선택한 OWNER 신청이 승인되었습니다.",
                        "approvedCount", approvedCount
                )
        );
    }
}
