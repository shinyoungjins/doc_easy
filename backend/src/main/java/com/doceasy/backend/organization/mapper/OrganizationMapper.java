
package com.doceasy.backend.organization.mapper;

import com.doceasy.backend.organization.dto.OrganizationResponse;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OrganizationMapper {

    @Select("""
        SELECT
            o.organization_id AS "organizationId",
            o.organization_name AS "organizationName",
            o.organization_type AS "organizationType",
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
          AND om.role = 'OWNER'
          AND om.status = 'ACTIVE'
          AND o.status = 'ACTIVE'
        ORDER BY o.organization_id DESC
        """)
    List<OrganizationResponse> findMyOrganizations(
            @Param("memberId") Long memberId
    );
}
