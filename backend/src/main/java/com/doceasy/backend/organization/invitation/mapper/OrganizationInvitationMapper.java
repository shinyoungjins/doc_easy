
package com.doceasy.backend.organization.invitation.mapper;

import com.doceasy.backend.organization.invitation.dto.OrganizationInvitationAcceptanceInfo;
import com.doceasy.backend.organization.invitation.dto.OrganizationInvitationResponse;

import org.apache.ibatis.annotations.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 조직 초대 Mapper
 *
 * organization_invitation:
 * 조직 초대 정보 관리
 *
 * organization_member:
 * 조직 회원 소속 관리
 *
 * organization_member_history:
 * 조직 회원 초대 및 가입 이력 관리
 */
@Mapper
public interface OrganizationInvitationMapper {


    // =====================================================
    // 1. 활성 OWNER 확인
    // =====================================================

    @Select("""
        SELECT COUNT(*)
        FROM public.organization_member
        WHERE organization_id = #{organizationId}
          AND member_id = #{memberId}
          AND role = 'OWNER'
          AND status = 'ACTIVE'
        """)
    int countActiveOwner(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 2. 활성 회원 이메일 확인
    // =====================================================

    @Select("""
        SELECT COUNT(*)
        FROM public.member
        WHERE LOWER(email) = LOWER(#{email})
          AND status = 'ACTIVE'
        """)
    int countActiveMemberByEmail(
            @Param("email") String email
    );


    // =====================================================
    // 3. 조직 내 활성 회원 중복 확인
    // =====================================================

    @Select("""
        SELECT COUNT(*)
        FROM public.organization_member om
        JOIN public.member m
          ON m.member_id = om.member_id
        WHERE om.organization_id = #{organizationId}
          AND LOWER(m.email) = LOWER(#{email})
          AND om.status = 'ACTIVE'
        """)
    int countActiveOrganizationMember(
            @Param("organizationId") Long organizationId,
            @Param("email") String email
    );


    // =====================================================
    // 4. 대기 중인 초대 중복 확인
    // =====================================================

    @Select("""
        SELECT COUNT(*)
        FROM public.organization_invitation
        WHERE organization_id = #{organizationId}
          AND LOWER(email) = LOWER(#{email})
          AND status = 'PENDING'
          AND expires_at > CURRENT_TIMESTAMP
        """)
    int countPendingInvitation(
            @Param("organizationId") Long organizationId,
            @Param("email") String email
    );


    // =====================================================
    // 5. 만료된 초대 상태 변경
    // =====================================================

    @Update("""
        UPDATE public.organization_invitation
        SET status = 'EXPIRED'
        WHERE organization_id = #{organizationId}
          AND status = 'PENDING'
          AND expires_at <= CURRENT_TIMESTAMP
        """)
    int expireOldInvitations(
            @Param("organizationId") Long organizationId
    );


    // =====================================================
    // 6. 초대 정보 등록
    // =====================================================

    @Select("""
        INSERT INTO public.organization_invitation (
            organization_id,
            email,
            invitation_token,
            invited_by,
            status,
            expires_at
        )
        VALUES (
            #{organizationId},
            #{email},
            #{tokenHash},
            #{actorMemberId},
            'PENDING',
            #{expiresAt}
        )
        RETURNING invitation_id
        """)
    Long insertInvitation(
            @Param("organizationId") Long organizationId,
            @Param("email") String email,
            @Param("tokenHash") String tokenHash,
            @Param("actorMemberId") Long actorMemberId,
            @Param("expiresAt") LocalDateTime expiresAt
    );


    // =====================================================
    // 7. 초대 발송 이력 등록
    // =====================================================

    @Insert("""
        INSERT INTO public.organization_member_history (
            organization_id,
            target_email,
            actor_member_id,
            event_type,
            description,
            created_at
        )
        VALUES (
            #{organizationId},
            #{email},
            #{actorMemberId},
            'INVITED',
            '조직 회원 초대 발송',
            CURRENT_TIMESTAMP
        )
        """)
    int insertInvitationHistory(
            @Param("organizationId") Long organizationId,
            @Param("email") String email,
            @Param("actorMemberId") Long actorMemberId
    );


    // =====================================================
    // 8. 조직 초대 목록 조회
    // =====================================================

    @Select("""
        SELECT
            invitation_id,
            email,
            status,
            expires_at,
            created_at
        FROM public.organization_invitation
        WHERE organization_id = #{organizationId}
        ORDER BY created_at DESC, invitation_id DESC
        """)
    @Results({
            @Result(property = "invitationId", column = "invitation_id"),
            @Result(property = "email", column = "email"),
            @Result(property = "status", column = "status"),
            @Result(property = "expiresAt", column = "expires_at"),
            @Result(property = "createdAt", column = "created_at")
    })
    List<OrganizationInvitationResponse> findInvitations(
            @Param("organizationId") Long organizationId
    );


    // =====================================================
    // 9. 조직 초대 취소
    // OWNER 본인의 조직에서 대기 중인 초대만 취소
    // =====================================================

    @Update("""
        UPDATE public.organization_invitation oi
        SET status = 'CANCELLED'
        WHERE oi.invitation_id = #{invitationId}
          AND oi.organization_id = #{organizationId}
          AND oi.status = 'PENDING'
          AND oi.expires_at > CURRENT_TIMESTAMP
          AND EXISTS (
              SELECT 1
              FROM public.organization_member om
              WHERE om.organization_id = oi.organization_id
                AND om.member_id = #{memberId}
                AND om.role = 'OWNER'
                AND om.status = 'ACTIVE'
          )
        """)
    int cancelInvitation(
            @Param("organizationId") Long organizationId,
            @Param("invitationId") Long invitationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 10. 초대 취소 이력 등록
    // =====================================================

    @Insert("""
        INSERT INTO public.organization_member_history (
            organization_id,
            target_email,
            actor_member_id,
            event_type,
            description,
            created_at
        )
        SELECT
            oi.organization_id,
            oi.email,
            #{memberId},
            'INVITATION_CANCELLED',
            '조직 회원 초대 취소',
            CURRENT_TIMESTAMP
        FROM public.organization_invitation oi
        WHERE oi.invitation_id = #{invitationId}
          AND oi.organization_id = #{organizationId}
          AND oi.status = 'CANCELLED'
        """)
    int insertCancellationHistory(
            @Param("organizationId") Long organizationId,
            @Param("invitationId") Long invitationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 11. 토큰으로 초대 정보 조회
    // FOR UPDATE로 동시 수락 방지
    // =====================================================

    // =====================================================
    // 11. 토큰으로 초대 정보 조회
    // 초대 데이터 행 잠금으로 동시 수락 방지
    // =====================================================

    @Select("""
        SELECT
            oi.invitation_id,
            oi.organization_id,
            oi.email,
            oi.status,
            oi.expires_at,
            o.organization_name AS organization_name
        FROM public.organization_invitation oi
        JOIN public.organization o
          ON o.organization_id = oi.organization_id
        WHERE oi.invitation_token = #{tokenHash}
        FOR UPDATE OF oi
        """)
    @Results({
            @Result(property = "invitationId", column = "invitation_id"),
            @Result(property = "organizationId", column = "organization_id"),
            @Result(property = "email", column = "email"),
            @Result(property = "status", column = "status"),
            @Result(property = "expiresAt", column = "expires_at"),
            @Result(property = "organizationName", column = "organization_name")
    })
    OrganizationInvitationAcceptanceInfo findInvitationForAcceptance(
            @Param("tokenHash") String tokenHash
    );



    // =====================================================
    // 12. 개별 초대 만료 처리
    // =====================================================

    @Update("""
        UPDATE public.organization_invitation
        SET status = 'EXPIRED'
        WHERE invitation_id = #{invitationId}
          AND status = 'PENDING'
          AND expires_at <= CURRENT_TIMESTAMP
        """)
    int expireInvitation(
            @Param("invitationId") Long invitationId
    );


    // =====================================================
    // 13. 기존 조직 회원 소속 여부 확인
    // =====================================================

    @Select("""
        SELECT organization_member_id
        FROM public.organization_member
        WHERE organization_id = #{organizationId}
          AND member_id = #{memberId}
        """)
    Long findOrganizationMemberId(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 14. 초대 수락 처리
    // =====================================================

    @Update("""
        UPDATE public.organization_invitation
        SET
            status = 'ACCEPTED',
            accepted_at = CURRENT_TIMESTAMP
        WHERE invitation_id = #{invitationId}
          AND status = 'PENDING'
          AND expires_at > CURRENT_TIMESTAMP
        """)
    int acceptInvitation(
            @Param("invitationId") Long invitationId
    );


    // =====================================================
    // 15. 조직 회원 등록
    // =====================================================

    @Select("""
        INSERT INTO public.organization_member (
            organization_id,
            member_id,
            role,
            status,
            joined_at,
            created_at
        )
        VALUES (
            #{organizationId},
            #{memberId},
            'USER',
            'ACTIVE',
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        RETURNING organization_member_id
        """)
    Long insertOrganizationMember(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 16. 조직 가입 이력 등록
    // =====================================================

    @Insert("""
        INSERT INTO public.organization_member_history (
            organization_id,
            organization_member_id,
            target_member_id,
            target_email,
            actor_member_id,
            event_type,
            new_role,
            new_status,
            description,
            created_at
        )
        VALUES (
            #{organizationId},
            #{organizationMemberId},
            #{memberId},
            #{email},
            #{memberId},
            'JOINED',
            'USER',
            'ACTIVE',
            '조직 초대 수락 및 가입 완료',
            CURRENT_TIMESTAMP
        )
        """)
    int insertJoinHistory(
            @Param("organizationId") Long organizationId,
            @Param("organizationMemberId") Long organizationMemberId,
            @Param("memberId") Long memberId,
            @Param("email") String email
    );


    // =====================================================
    // 기존 조직 회원 상태 조회
    // =====================================================

    @Select("""
        SELECT status
        FROM public.organization_member
        WHERE organization_id = #{organizationId}
          AND member_id = #{memberId}
        """)
    String findOrganizationMemberStatus(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 소속 해제된 회원 재가입 처리
    // WITHDRAWN → ACTIVE
    // =====================================================

    @Update("""
        UPDATE public.organization_member
        SET
            status = 'ACTIVE',
            role = 'USER',
            joined_at = CURRENT_TIMESTAMP
        WHERE organization_id = #{organizationId}
          AND member_id = #{memberId}
          AND status = 'WITHDRAWN'
        """)
    int reactivateOrganizationMember(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );

}
