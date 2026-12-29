package com.doceasy.backend.organization.mapper;
import com.doceasy.backend.organization.dto.OwnerApplicationDetailResponse;
import com.doceasy.backend.organization.dto.OwnerApplicationResponse;

import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface AdminOwnerApplicationMapper {

    // OWNER 신청 목록 조회
    @Select("""
        SELECT
            oa.application_id,
            oa.member_id,
            m.email,
            m.member_name,
            oa.organization_name,
            oa.organization_type,
            oa.status,
            oa.applied_at
        FROM owner_application oa
        JOIN member m
            ON m.member_id = oa.member_id
        ORDER BY
            CASE WHEN oa.status = 'PENDING' THEN 0 ELSE 1 END,
            oa.applied_at DESC,
            oa.application_id DESC
        """)
    @Results({
            @Result(property = "applicationId", column = "application_id"),
            @Result(property = "memberId", column = "member_id"),
            @Result(property = "email", column = "email"),
            @Result(property = "memberName", column = "member_name"),
            @Result(property = "organizationName", column = "organization_name"),
            @Result(property = "organizationType", column = "organization_type"),
            @Result(property = "status", column = "status"),
            @Result(property = "appliedAt", column = "applied_at")
    })
    List<OwnerApplicationResponse> findAllApplications();


    // OWNER 신청 상세 조회
    @Select("""
        SELECT
            oa.application_id,
            oa.member_id,
            m.email,
            m.member_name,
            oa.organization_name,
            oa.organization_type,
            oa.business_number,
            oa.representative_name,
            oa.contact_email,
            oa.application_reason,
            oa.status,
            oa.reviewed_by,
            oa.reviewed_at,
            oa.rejection_reason,
            oa.applied_at
        FROM owner_application oa
        JOIN member m
            ON m.member_id = oa.member_id
        WHERE oa.application_id = #{applicationId}
        """)
    @Results({
            @Result(property = "applicationId", column = "application_id"),
            @Result(property = "memberId", column = "member_id"),
            @Result(property = "email", column = "email"),
            @Result(property = "memberName", column = "member_name"),
            @Result(property = "organizationName", column = "organization_name"),
            @Result(property = "organizationType", column = "organization_type"),
            @Result(property = "businessNumber", column = "business_number"),
            @Result(property = "representativeName", column = "representative_name"),
            @Result(property = "contactEmail", column = "contact_email"),
            @Result(property = "applicationReason", column = "application_reason"),
            @Result(property = "status", column = "status"),
            @Result(property = "reviewedBy", column = "reviewed_by"),
            @Result(property = "reviewedAt", column = "reviewed_at"),
            @Result(property = "rejectionReason", column = "rejection_reason"),
            @Result(property = "appliedAt", column = "applied_at")
    })
    OwnerApplicationDetailResponse findApplicationById(
            @Param("applicationId") Long applicationId
    );


    // 신청 상태 잠금 조회
    @Select("""
        SELECT status
        FROM owner_application
        WHERE application_id = #{applicationId}
        FOR UPDATE
        """)
    String findStatusForUpdate(
            @Param("applicationId") Long applicationId
    );


    // 조직 생성
    @Select("""
        INSERT INTO organization (
            organization_name,
            organization_type,
            business_number,
            representative_name,
            contact_email,
            status,
            created_at,
            updated_at
        )
        VALUES (
            #{organizationName},
            #{organizationType},
            #{businessNumber},
            #{representativeName},
            #{contactEmail},
            'ACTIVE',
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        RETURNING organization_id
        """)
    Long insertOrganization(
            @Param("organizationName") String organizationName,
            @Param("organizationType") String organizationType,
            @Param("businessNumber") String businessNumber,
            @Param("representativeName") String representativeName,
            @Param("contactEmail") String contactEmail
    );


    // 조직 OWNER 등록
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
    int insertOrganizationOwner(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );


    // 신청 승인 처리
    @Update("""
        UPDATE owner_application
        SET
            status = 'APPROVED',
            reviewed_by = #{adminMemberId},
            reviewed_at = CURRENT_TIMESTAMP,
            rejection_reason = NULL
        WHERE application_id = #{applicationId}
          AND status = 'PENDING'
        """)
    int approveApplication(
            @Param("applicationId") Long applicationId,
            @Param("adminMemberId") Long adminMemberId
    );


    // 신청 반려 처리
    @Update("""
        UPDATE owner_application
        SET
            status = 'REJECTED',
            reviewed_by = #{adminMemberId},
            reviewed_at = CURRENT_TIMESTAMP,
            rejection_reason = #{rejectionReason}
        WHERE application_id = #{applicationId}
          AND status = 'PENDING'
        """)
    int rejectApplication(
            @Param("applicationId") Long applicationId,
            @Param("adminMemberId") Long adminMemberId,
            @Param("rejectionReason") String rejectionReason
    );
}
