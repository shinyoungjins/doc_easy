
package com.doceasy.backend.organization.service;

import com.doceasy.backend.organization.dto.OwnerApplicationDetailResponse;
import com.doceasy.backend.organization.dto.OwnerApplicationResponse;
import com.doceasy.backend.organization.mapper.AdminOwnerApplicationMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AdminOwnerApplicationService {

    private final AdminOwnerApplicationMapper adminOwnerApplicationMapper;

    // 신청 목록 조회
    @Transactional(readOnly = true)
    public List<OwnerApplicationResponse> getApplications() {

        return adminOwnerApplicationMapper.findAllApplications();
    }

    // 신청 상세 조회
    @Transactional(readOnly = true)
    public OwnerApplicationDetailResponse getApplication(
            Long applicationId
    ) {

        OwnerApplicationDetailResponse application =
                adminOwnerApplicationMapper.findApplicationById(applicationId);

        if (application == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "신청 정보를 찾을 수 없습니다."
            );
        }

        return application;
    }

    // 개별 승인
    @Transactional
    public void approve(
            Long applicationId,
            Long adminMemberId
    ) {

        approveInternal(applicationId, adminMemberId);
    }

    // 일괄 승인
    @Transactional
    public int bulkApprove(
            List<Long> applicationIds,
            Long adminMemberId
    ) {

        if (applicationIds == null || applicationIds.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "승인할 신청을 선택해 주세요."
            );
        }

        Set<Long> uniqueIds = new LinkedHashSet<>(applicationIds);

        for (Long applicationId : uniqueIds) {

            if (applicationId == null || applicationId <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "올바르지 않은 신청 번호입니다."
                );
            }

            approveInternal(applicationId, adminMemberId);
        }

        return uniqueIds.size();
    }

    // 승인 공통 처리
    private void approveInternal(
            Long applicationId,
            Long adminMemberId
    ) {

        // 신청 상태 잠금 조회
        String status =
                adminOwnerApplicationMapper.findStatusForUpdate(applicationId);

        if (status == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "신청 정보를 찾을 수 없습니다. 신청 번호: " + applicationId
            );
        }

        if (!"PENDING".equals(status)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "승인 대기 상태의 신청만 승인할 수 있습니다."
            );
        }

        OwnerApplicationDetailResponse application =
                adminOwnerApplicationMapper.findApplicationById(applicationId);

        if (application == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "신청 정보를 찾을 수 없습니다."
            );
        }

        // 조직 유형 검증
        String organizationType = application.getOrganizationType();

        if (!"COMPANY".equals(organizationType)
                && !"PERSONAL".equals(organizationType)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "올바르지 않은 조직 유형입니다."
            );
        }

        // 조직 생성
        Long organizationId =
                adminOwnerApplicationMapper.insertOrganization(
                        application.getOrganizationName(),
                        organizationType,
                        application.getBusinessNumber(),
                        application.getRepresentativeName(),
                        application.getContactEmail()
                );

        if (organizationId == null) {
            throw new IllegalStateException(
                    "조직 생성에 실패했습니다."
            );
        }

        // 조직 OWNER 등록
        int ownerCount =
                adminOwnerApplicationMapper.insertOrganizationOwner(
                        organizationId,
                        application.getMemberId()
                );

        if (ownerCount != 1) {
            throw new IllegalStateException(
                    "조직 OWNER 등록에 실패했습니다."
            );
        }

        // 신청 승인 처리
        int updatedCount =
                adminOwnerApplicationMapper.approveApplication(
                        applicationId,
                        adminMemberId
                );

        if (updatedCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "신청 승인 처리에 실패했습니다."
            );
        }
    }

    // 개별 반려
    @Transactional
    public void reject(
            Long applicationId,
            Long adminMemberId,
            String rejectionReason
    ) {

        if (rejectionReason == null || rejectionReason.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "반려 사유를 입력해 주세요."
            );
        }

        String status =
                adminOwnerApplicationMapper.findStatusForUpdate(applicationId);

        if (status == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "신청 정보를 찾을 수 없습니다."
            );
        }

        if (!"PENDING".equals(status)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "승인 대기 상태의 신청만 반려할 수 있습니다."
            );
        }

        int updatedCount =
                adminOwnerApplicationMapper.rejectApplication(
                        applicationId,
                        adminMemberId,
                        rejectionReason.trim()
                );

        if (updatedCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "신청 반려 처리에 실패했습니다."
            );
        }
    }
}
