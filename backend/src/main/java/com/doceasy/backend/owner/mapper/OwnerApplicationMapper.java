
package com.doceasy.backend.owner.mapper;

import org.apache.ibatis.annotations.*;

@Mapper
public interface OwnerApplicationMapper {

    @Select("""
        SELECT COUNT(*)
        FROM owner_application
        WHERE member_id = #{memberId}
          AND status = 'PENDING'
        """)
    int countPendingApplication(
            @Param("memberId") Long memberId
    );

    @Select("""
        SELECT COUNT(*)
        FROM organization_member
        WHERE member_id = #{memberId}
          AND role = 'OWNER'
          AND status = 'ACTIVE'
        """)
    int countActiveOwner(
            @Param("memberId") Long memberId
    );

    @Select("""
        INSERT INTO owner_application (
            member_id,
            organization_name,
            organization_type,
            business_number,
            representative_name,
            contact_email,
            application_reason
        )
        VALUES (
            #{memberId},
            #{organizationName},
            #{organizationType},
            #{businessNumber},
            #{representativeName},
            #{contactEmail},
            #{applicationReason}
        )
        RETURNING application_id
        """)
    Long insertApplication(
            @Param("memberId") Long memberId,
            @Param("organizationName") String organizationName,
            @Param("organizationType") String organizationType,
            @Param("businessNumber") String businessNumber,
            @Param("representativeName") String representativeName,
            @Param("contactEmail") String contactEmail,
            @Param("applicationReason") String applicationReason
    );
}
