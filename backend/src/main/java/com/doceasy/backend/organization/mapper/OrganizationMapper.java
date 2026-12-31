
package com.doceasy.backend.organization.mapper;

import com.doceasy.backend.organization.dto.OrganizationResponse;
import com.doceasy.backend.organization.dto.OrganizationDetailResponse;
import com.doceasy.backend.organization.dto.OrganizationUpdateRequest;
import com.doceasy.backend.organization.dto.OrganizationMemberResponse;
import com.doceasy.backend.organization.dto.OrganizationMemberHistoryResponse;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;
import org.apache.ibatis.annotations.Insert;

import java.util.List;

/**
 * 워크스페이스 및 회원 관리 Mapper
 */
@Mapper
public interface OrganizationMapper {

    // =====================================================
    // 1. 내가 소속된 워크스페이스 목록 조회
    // =====================================================

    @Select("""
        SELECT
            o.organization_id AS "organizationId",
            o.organization_name AS "organizationName",
            om.role AS "role",
            (
                SELECT COUNT(*)
                FROM organization_member member_count
                WHERE member_count.organization_id = o.organization_id
                  AND member_count.status = 'ACTIVE'
            ) AS "memberCount"
        FROM organization o
        INNER JOIN organization_member om
            ON om.organization_id = o.organization_id
        WHERE om.member_id = #{memberId}
          AND om.status = 'ACTIVE'
          AND o.status = 'ACTIVE'
        ORDER BY o.organization_id DESC
        """)
    List<OrganizationResponse> findMyOrganizations(
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 2. 워크스페이스 상세 정보 조회
    // =====================================================

    @Select("""
        SELECT
            o.organization_id AS "organizationId",
            o.organization_name AS "organizationName",
            o.description AS "description",
            o.status AS "status",
            (
                SELECT COUNT(*)
                FROM organization_member member_count
                WHERE member_count.organization_id = o.organization_id
                  AND member_count.status = 'ACTIVE'
            ) AS "memberCount"
        FROM organization o
        INNER JOIN organization_member om
            ON om.organization_id = o.organization_id
        WHERE o.organization_id = #{organizationId}
          AND om.member_id = #{memberId}
          AND om.status = 'ACTIVE'
          AND o.status = 'ACTIVE'
        """)
    OrganizationDetailResponse findMyOrganization(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 3. 워크스페이스 정보 수정
    // OWNER만 수정 가능
    // =====================================================

    @Update("""
        UPDATE organization o
        SET
            organization_name = TRIM(#{request.organizationName}),
            description = NULLIF(TRIM(#{request.description}), ''),
            updated_at = CURRENT_TIMESTAMP
        WHERE o.organization_id = #{organizationId}
          AND o.status = 'ACTIVE'
          AND EXISTS (
              SELECT 1
              FROM organization_member om
              WHERE om.organization_id = o.organization_id
                AND om.member_id = #{memberId}
                AND om.role = 'OWNER'
                AND om.status = 'ACTIVE'
          )
        """)
    int updateMyOrganization(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId,
            @Param("request") OrganizationUpdateRequest request
    );


    // =====================================================
    // 4. 워크스페이스 회원 목록 조회
    // =====================================================

    @Select("""
        SELECT
            m.member_id AS "memberId",
            m.member_name AS "memberName",
            m.email AS "email",
            om.role AS "role",
            om.status AS "membershipStatus",
            m.status AS "memberStatus",
            om.joined_at AS "joinedAt"
        FROM organization_member om
        INNER JOIN organization o
            ON o.organization_id = om.organization_id
        INNER JOIN member m
            ON m.member_id = om.member_id
        WHERE om.organization_id = #{organizationId}
          AND om.status = 'ACTIVE'
          AND o.status = 'ACTIVE'
          AND EXISTS (
              SELECT 1
              FROM organization_member current_member
              WHERE current_member.organization_id = o.organization_id
                AND current_member.member_id = #{memberId}
                AND current_member.status = 'ACTIVE'
          )
        ORDER BY
            CASE om.role
                WHEN 'OWNER' THEN 0
                ELSE 1
            END,
            om.joined_at DESC
        """)
    List<OrganizationMemberResponse> findOrganizationMembers(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 5. 회원 소속 해제
    // =====================================================

    @Update("""
        UPDATE organization_member target
        SET status = 'WITHDRAWN'
        WHERE target.organization_id = #{organizationId}
          AND target.member_id = #{targetMemberId}
          AND target.status = 'ACTIVE'
          AND target.role = 'USER'
          AND EXISTS (
              SELECT 1
              FROM organization_member owner
              WHERE owner.organization_id = target.organization_id
                AND owner.member_id = #{actorMemberId}
                AND owner.role = 'OWNER'
                AND owner.status = 'ACTIVE'
          )
        """)
    int withdrawOrganizationMember(
            @Param("organizationId") Long organizationId,
            @Param("targetMemberId") Long targetMemberId,
            @Param("actorMemberId") Long actorMemberId
    );


    // =====================================================
    // 6. 회원 소속 해제 이력 저장
    // =====================================================

    @Insert("""
        INSERT INTO organization_member_history (
            organization_id,
            organization_member_id,
            target_member_id,
            target_email,
            actor_member_id,
            event_type,
            previous_role,
            new_role,
            previous_status,
            new_status,
            description
        )
        SELECT
            om.organization_id,
            om.organization_member_id,
            om.member_id,
            m.email,
            #{actorMemberId},
            'REMOVED',
            om.role,
            om.role,
            'ACTIVE',
            'WITHDRAWN',
            'OWNER에 의해 조직 소속이 해제되었습니다.'
        FROM organization_member om
        INNER JOIN member m
            ON m.member_id = om.member_id
        WHERE om.organization_id = #{organizationId}
          AND om.member_id = #{targetMemberId}
          AND om.status = 'WITHDRAWN'
        """)
    int insertMemberRemovalHistory(
            @Param("organizationId") Long organizationId,
            @Param("targetMemberId") Long targetMemberId,
            @Param("actorMemberId") Long actorMemberId
    );


    // =====================================================
    // 7. 워크스페이스 회원 이력 조회
    // =====================================================

    @Select("""
        SELECT
            h.history_id AS "historyId",
            h.target_member_id AS "targetMemberId",
            target.member_name AS "targetMemberName",
            COALESCE(h.target_email, target.email) AS "targetEmail",
            h.actor_member_id AS "actorMemberId",
            actor.member_name AS "actorMemberName",
            h.event_type AS "eventType",
            h.previous_role AS "previousRole",
            h.new_role AS "newRole",
            h.previous_status AS "previousStatus",
            h.new_status AS "newStatus",
            h.description AS "description",
            h.created_at AS "createdAt"
        FROM organization_member_history h
        LEFT JOIN member target
            ON target.member_id = h.target_member_id
        INNER JOIN member actor
            ON actor.member_id = h.actor_member_id
        WHERE h.organization_id = #{organizationId}
          AND EXISTS (
              SELECT 1
              FROM organization_member owner
              WHERE owner.organization_id = h.organization_id
                AND owner.member_id = #{memberId}
                AND owner.role = 'OWNER'
                AND owner.status = 'ACTIVE'
          )
        ORDER BY h.created_at DESC, h.history_id DESC
        """)
    List<OrganizationMemberHistoryResponse> findOrganizationMemberHistory(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 8. 워크스페이스 생성
    // =====================================================
    @Select("""
    INSERT INTO organization (
        organization_name,
        status,
        description,
        created_at,
        updated_at
    )
    VALUES (
        #{organizationName},
        'ACTIVE',
        #{description},
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    )
    RETURNING organization_id
    """)
    Long insertWorkspace(
            @Param("organizationName") String organizationName,
            @Param("description") String description
    );


    // =====================================================
    // 9. 생성자 OWNER 등록
    // =====================================================

    @Insert("""
        INSERT INTO organization_member (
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
            'OWNER',
            'ACTIVE',
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        """)
    int insertWorkspaceOwner(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // =====================================================
    // 10. OWNER 권한 확인
    // =====================================================

    @Select("""
        SELECT COUNT(*)
        FROM organization_member
        WHERE organization_id = #{organizationId}
          AND member_id = #{memberId}
          AND role = 'OWNER'
          AND status = 'ACTIVE'
        """)
    int countActiveOwner(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );

}
