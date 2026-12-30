
package com.doceasy.backend.organization.service;

import com.doceasy.backend.organization.dto.OrganizationResponse;
import com.doceasy.backend.organization.dto.OrganizationDetailResponse;
import com.doceasy.backend.organization.dto.OrganizationUpdateRequest;
import com.doceasy.backend.organization.dto.OrganizationMemberResponse;
import com.doceasy.backend.organization.dto.OrganizationMemberHistoryResponse;
import com.doceasy.backend.organization.mapper.OrganizationMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * 조직 관련 비즈니스 로직
 *
 * 조직 OWNER 권한 검증과 조직 회원 관리,
 * 회원 소속 해제 및 이력 관리를 담당한다.
 */
@Service
@RequiredArgsConstructor
public class OrganizationService {

    private final OrganizationMapper organizationMapper;

    // =====================================================
    // 1. 내 조직 목록 조회
    // =====================================================

    @Transactional(readOnly = true)
    public List<OrganizationResponse> getMyOrganizations(
            Long memberId
    ) {
        return organizationMapper.findMyOrganizations(memberId);
    }


    // =====================================================
    // 2. 조직 상세 정보 조회
    // =====================================================

    @Transactional(readOnly = true)
    public OrganizationDetailResponse getMyOrganization(
            Long organizationId,
            Long memberId
    ) {
        OrganizationDetailResponse organization =
                organizationMapper.findMyOrganization(
                        organizationId,
                        memberId
                );

        if (organization == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "조직 정보를 찾을 수 없거나 접근 권한이 없습니다."
            );
        }

        return organization;
    }


    // =====================================================
    // 3. 조직 정보 수정
    // =====================================================

    @Transactional
    public void updateMyOrganization(
            Long organizationId,
            Long memberId,
            OrganizationUpdateRequest request
    ) {
        int updatedCount =
                organizationMapper.updateMyOrganization(
                        organizationId,
                        memberId,
                        request
                );

        if (updatedCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "조직 정보를 찾을 수 없거나 수정 권한이 없습니다."
            );
        }
    }



    // =====================================================
    // 4. 조직 회원 목록 조회
    // OWNER와 USER 모두 조회 가능
    // =====================================================

    @Transactional(readOnly = true)
    public List<OrganizationMemberResponse> getOrganizationMembers(
            Long organizationId,
            Long memberId
    ) {

        if (memberId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "로그인이 필요합니다."
            );
        }

        return organizationMapper.findOrganizationMembers(
                organizationId,
                memberId
        );
    }



    // =====================================================
    // 5. 조직 회원 소속 해제
    // =====================================================

    @Transactional
    public void withdrawOrganizationMember(
            Long organizationId,
            Long targetMemberId,
            Long actorMemberId
    ) {
        // 자기 자신을 소속 해제하는 행위 방지
        if (targetMemberId.equals(actorMemberId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "본인의 조직 소속은 이 기능으로 해제할 수 없습니다."
            );
        }

        // DB에서 OWNER 권한과 대상 회원의 USER 권한,
        // 현재 ACTIVE 상태를 함께 검증하고 상태를 변경한다.
        int updatedCount =
                organizationMapper.withdrawOrganizationMember(
                        organizationId,
                        targetMemberId,
                        actorMemberId
                );

        if (updatedCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "대상 회원이 존재하지 않거나 소속 해제 권한이 없습니다."
            );
        }

        // 소속 해제 처리 이력을 저장한다.
        int historyCount =
                organizationMapper.insertMemberRemovalHistory(
                        organizationId,
                        targetMemberId,
                        actorMemberId
                );

        // 이력 저장에 실패하면 전체 트랜잭션을 롤백한다.
        if (historyCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "회원 소속 해제 이력을 저장하지 못했습니다."
            );
        }
    }


    // =====================================================
    // 6. 조직 회원 이력 조회
    // =====================================================

    @Transactional(readOnly = true)
    public List<OrganizationMemberHistoryResponse> getOrganizationMemberHistory(
            Long organizationId,
            Long memberId
    ) {
        // 이력 조회 전 OWNER 권한을 확인한다.
        validateOwner(organizationId, memberId);

        return organizationMapper.findOrganizationMemberHistory(
                organizationId,
                memberId
        );
    }



    // =====================================================
    // OWNER 권한 검증
    // =====================================================

    private void validateOwner(
            Long organizationId,
            Long memberId
    ) {

        if (memberId == null ||
                organizationMapper.countActiveOwner(
                        organizationId,
                        memberId
                ) != 1) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "조직 OWNER만 이용할 수 있는 기능입니다."
            );
        }
    }

}
