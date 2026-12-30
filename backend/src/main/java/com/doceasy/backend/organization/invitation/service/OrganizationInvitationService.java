
package com.doceasy.backend.organization.invitation.service;

import com.doceasy.backend.common.email.EmailService;
import com.doceasy.backend.member.mapper.MemberMapper;
import com.doceasy.backend.organization.invitation.dto.OrganizationInvitationAcceptanceInfo;
import com.doceasy.backend.organization.invitation.dto.OrganizationInvitationResponse;
import com.doceasy.backend.organization.invitation.mapper.OrganizationInvitationMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;

/**
 * 조직 초대 서비스
 *
 * 주요 기능
 * 1. 조직 회원 초대 발송
 * 2. 조직 초대 목록 조회
 * 3. 조직 초대 취소
 * 4. 조직 초대 수락
 * 5. 신규 조직 회원 등록
 * 6. 기존 WITHDRAWN 회원 재가입
 * 7. 조직 회원 이력 관리
 */
@Service
@RequiredArgsConstructor
public class OrganizationInvitationService {

    private final OrganizationInvitationMapper invitationMapper;
    private final MemberMapper memberMapper;
    private final EmailService emailService;

    // 보안 토큰 생성용 난수
    private static final SecureRandom RANDOM = new SecureRandom();

    // 초대 유효기간
    private static final int INVITATION_EXPIRE_DAYS = 7;

    // 프론트엔드 주소
    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;


    // =====================================================
    // 1. 조직 회원 초대 발송
    // =====================================================

    @Transactional
    public void sendInvitation(
            Long organizationId,
            Long actorMemberId,
            String email
    ) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "초대할 이메일을 입력해 주세요."
            );
        }

        // 이메일 공백 제거 및 소문자 통일
        String normalizedEmail = email.trim().toLowerCase();

        // OWNER 권한 확인
        validateOwner(organizationId, actorMemberId);

        // 기존 만료 초대 처리
        invitationMapper.expireOldInvitations(organizationId);

        // 가입된 회원인지 확인
        if (invitationMapper.countActiveMemberByEmail(
                normalizedEmail
        ) != 1) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "가입된 회원의 이메일만 초대할 수 있습니다."
            );
        }

        // 이미 조직에 ACTIVE 상태로 가입되어 있는지 확인
        if (invitationMapper.countActiveOrganizationMember(
                organizationId,
                normalizedEmail
        ) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 해당 조직에 소속된 회원입니다."
            );
        }

        // 동일 이메일의 대기 중인 초대 확인
        if (invitationMapper.countPendingInvitation(
                organizationId,
                normalizedEmail
        ) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 초대 대기 중인 이메일입니다."
            );
        }

        // -------------------------------------------------
        // 초대 토큰 생성
        // -------------------------------------------------

        byte[] tokenBytes = new byte[32];
        RANDOM.nextBytes(tokenBytes);

        // 이메일 링크에 사용할 원본 토큰
        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(tokenBytes);

        // DB에는 SHA-256 해시만 저장
        String tokenHash = sha256(rawToken);

        // 만료일 계산
        LocalDateTime expiresAt =
                LocalDateTime.now().plusDays(INVITATION_EXPIRE_DAYS);

        try {

            // 초대 정보 저장
            Long invitationId = invitationMapper.insertInvitation(
                    organizationId,
                    normalizedEmail,
                    tokenHash,
                    actorMemberId,
                    expiresAt
            );

            if (invitationId == null) {
                throw new IllegalStateException(
                        "초대 정보 저장에 실패했습니다."
                );
            }

            // 초대 발송 이력 저장
            int historyCount =
                    invitationMapper.insertInvitationHistory(
                            organizationId,
                            normalizedEmail,
                            actorMemberId
                    );

            if (historyCount != 1) {
                throw new IllegalStateException(
                        "초대 이력 저장에 실패했습니다."
                );
            }

            // 초대 수락 URL 생성
            String invitationUrl =
                    frontendUrl.replaceAll("/+$", "")
                            + "/invitation/accept?token="
                            + rawToken;

            // HTML 이메일 발송
            emailService.sendOrganizationInvitation(
                    normalizedEmail,
                    invitationUrl,
                    INVITATION_EXPIRE_DAYS
            );

        } catch (DataIntegrityViolationException exception) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 초대 대기 중인 이메일입니다."
            );
        }
    }


    // =====================================================
    // 2. 조직 초대 목록 조회
    // =====================================================

    @Transactional
    public List<OrganizationInvitationResponse> getInvitations(
            Long organizationId,
            Long memberId
    ) {

        // OWNER 권한 확인
        validateOwner(organizationId, memberId);

        // 만료 초대 상태 갱신
        invitationMapper.expireOldInvitations(organizationId);

        // 초대 목록 반환
        return invitationMapper.findInvitations(organizationId);
    }


    // =====================================================
    // 3. 조직 초대 취소
    // =====================================================

    @Transactional
    public void cancelInvitation(
            Long organizationId,
            Long invitationId,
            Long memberId
    ) {

        // OWNER의 해당 조직 초대인지 확인하고 취소
        int updatedCount = invitationMapper.cancelInvitation(
                organizationId,
                invitationId,
                memberId
        );

        if (updatedCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "취소할 초대가 없거나 취소 권한이 없습니다."
            );
        }

        // 취소 이력 저장
        int historyCount =
                invitationMapper.insertCancellationHistory(
                        organizationId,
                        invitationId,
                        memberId
                );

        if (historyCount != 1) {
            throw new IllegalStateException(
                    "초대 취소 이력 저장에 실패했습니다."
            );
        }
    }


    // =====================================================
    // 4. 조직 초대 수락
    // =====================================================

    @Transactional
    public OrganizationInvitationAcceptanceInfo acceptInvitation(
            String rawToken,
            Long memberId
    ) {

        // -------------------------------------------------
        // 4-1. 로그인 회원 확인
        // -------------------------------------------------

        if (memberId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "로그인이 필요합니다."
            );
        }

        if (rawToken == null || rawToken.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "초대 토큰이 없습니다."
            );
        }

        // -------------------------------------------------
        // 4-2. 로그인 회원 이메일 조회
        // -------------------------------------------------

        String memberEmail =
                memberMapper.findActiveEmailByMemberId(memberId);

        if (memberEmail == null || memberEmail.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "로그인 회원 정보를 확인할 수 없습니다."
            );
        }

        // -------------------------------------------------
        // 4-3. 토큰 해시 생성
        // -------------------------------------------------

        String tokenHash = sha256(rawToken);

        // -------------------------------------------------
        // 4-4. 초대 정보 조회
        // -------------------------------------------------

        OrganizationInvitationAcceptanceInfo invitation =
                invitationMapper.findInvitationForAcceptance(
                        tokenHash
                );

        if (invitation == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "유효하지 않은 초대 링크입니다."
            );
        }

        // -------------------------------------------------
        // 4-5. 초대 상태 확인
        // -------------------------------------------------

        if (!"PENDING".equals(invitation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 처리되었거나 취소된 초대입니다."
            );
        }

        // -------------------------------------------------
        // 4-6. 초대 만료 확인
        // -------------------------------------------------

        if (invitation.getExpiresAt() == null ||
                !invitation.getExpiresAt().isAfter(
                        LocalDateTime.now()
                )) {

            invitationMapper.expireInvitation(
                    invitation.getInvitationId()
            );

            throw new ResponseStatusException(
                    HttpStatus.GONE,
                    "초대 링크의 유효기간이 만료되었습니다."
            );
        }

        // -------------------------------------------------
        // 4-7. 이메일 일치 확인
        // -------------------------------------------------

        if (!memberEmail.trim().equalsIgnoreCase(
                invitation.getEmail()
        )) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "초대받은 이메일과 로그인한 계정의 이메일이 일치하지 않습니다."
            );
        }

        Long organizationId = invitation.getOrganizationId();

        // -------------------------------------------------
        // 4-8. 기존 조직 회원 상태 조회
        // -------------------------------------------------

        String existingStatus =
                invitationMapper.findOrganizationMemberStatus(
                        organizationId,
                        memberId
                );

        Long organizationMemberId;

        if ("ACTIVE".equals(existingStatus)) {

            // 이미 정상 가입된 회원
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 해당 조직에 가입한 회원입니다."
            );

        } else if ("WITHDRAWN".equals(existingStatus)) {

            // -------------------------------------------------
            // 기존 소속 해제 회원 재가입
            // -------------------------------------------------

            int updatedCount =
                    invitationMapper.reactivateOrganizationMember(
                            organizationId,
                            memberId
                    );

            if (updatedCount != 1) {
                throw new IllegalStateException(
                        "기존 조직 회원 재가입 처리에 실패했습니다."
                );
            }

            // 기존 organization_member_id 유지
            organizationMemberId =
                    invitationMapper.findOrganizationMemberId(
                            organizationId,
                            memberId
                    );

            if (organizationMemberId == null) {
                throw new IllegalStateException(
                        "기존 조직 회원 정보를 찾을 수 없습니다."
                );
            }

        } else if (existingStatus == null) {

            // -------------------------------------------------
            // 최초 가입 회원 신규 등록
            // -------------------------------------------------

            try {

                organizationMemberId =
                        invitationMapper.insertOrganizationMember(
                                organizationId,
                                memberId
                        );

            } catch (DataIntegrityViolationException exception) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "이미 조직에 등록된 회원입니다."
                );
            }

            if (organizationMemberId == null) {
                throw new IllegalStateException(
                        "조직 회원 등록에 실패했습니다."
                );
            }

        } else {

            // REJECTED 등 허용되지 않은 상태
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "현재 회원 상태에서는 조직 가입을 진행할 수 없습니다."
            );
        }

        // -------------------------------------------------
        // 4-9. 초대 수락 상태 변경
        // -------------------------------------------------

        int acceptedCount =
                invitationMapper.acceptInvitation(
                        invitation.getInvitationId()
                );

        if (acceptedCount != 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "초대 수락 처리에 실패했습니다. 다시 시도해 주세요."
            );
        }

        // -------------------------------------------------
        // 4-10. 조직 가입 이력 저장
        // 신규 가입과 재가입 모두 JOINED 기록
        // -------------------------------------------------

        int historyCount =
                invitationMapper.insertJoinHistory(
                        organizationId,
                        organizationMemberId,
                        memberId,
                        memberEmail
                );

        if (historyCount != 1) {
            throw new IllegalStateException(
                    "조직 가입 이력 저장에 실패했습니다."
            );
        }

        // -------------------------------------------------
        // 4-11. 가입 결과 반환
        // -------------------------------------------------

        return invitation;
    }


    // =====================================================
    // 5. OWNER 권한 확인
    // =====================================================

    private void validateOwner(
            Long organizationId,
            Long memberId
    ) {

        if (memberId == null ||
                invitationMapper.countActiveOwner(
                        organizationId,
                        memberId
                ) != 1) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "조직 OWNER만 초대 기능을 사용할 수 있습니다."
            );
        }
    }


    // =====================================================
    // 6. SHA-256 토큰 해시
    // =====================================================

    private String sha256(String value) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    value.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder()
                    .encodeToString(hash);

        } catch (Exception exception) {

            throw new IllegalStateException(
                    "초대 토큰 처리에 실패했습니다.",
                    exception
            );
        }
    }
}
