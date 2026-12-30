
package com.doceasy.backend.file.mapper;

import com.doceasy.backend.file.dto.FileUploadResponse;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;

@Mapper
public interface FileAssetMapper {

    // 조직 소속 및 활성 상태 확인
    @Select("""
        SELECT COUNT(*)
        FROM organization_member om
        JOIN organization o
          ON o.organization_id = om.organization_id
        WHERE om.organization_id = #{organizationId}
          AND om.member_id = #{memberId}
          AND om.status = 'ACTIVE'
          AND o.status = 'ACTIVE'
        """)
    int countActiveOrganizationMember(
            @Param("organizationId") Long organizationId,
            @Param("memberId") Long memberId
    );

    // 파일 메타데이터 등록
    @Select("""
        INSERT INTO file_asset (
            owner_type,
            owner_member_id,
            organization_id,
            uploaded_by_member_id,
            file_category,
            original_file_name,
            object_key,
            content_type,
            file_size,
            storage_provider,
            bucket_name,
            etag,
            status,
            created_at,
            updated_at
        )
        VALUES (
            #{ownerType},
            #{ownerMemberId},
            #{organizationId},
            #{uploadedByMemberId},
            #{fileCategory},
            #{originalFileName},
            #{objectKey},
            #{contentType},
            #{fileSize},
            'CLOUDFLARE_R2',
            #{bucketName},
            #{etag},
            'ACTIVE',
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        RETURNING file_id
        """)
    Long insertFileAsset(
            @Param("ownerType") String ownerType,
            @Param("ownerMemberId") Long ownerMemberId,
            @Param("organizationId") Long organizationId,
            @Param("uploadedByMemberId") Long uploadedByMemberId,
            @Param("fileCategory") String fileCategory,
            @Param("originalFileName") String originalFileName,
            @Param("objectKey") String objectKey,
            @Param("contentType") String contentType,
            @Param("fileSize") Long fileSize,
            @Param("bucketName") String bucketName,
            @Param("etag") String etag
    );

    // 업로드 결과 조회
    @Select("""
        SELECT
            file_id AS "fileId",
            original_file_name AS "originalFileName",
            file_category AS "fileCategory",
            owner_type AS "ownerType",
            organization_id AS "organizationId",
            file_size AS "fileSize",
            content_type AS "contentType",
            status,
            created_at AS "createdAt"
        FROM file_asset
        WHERE file_id = #{fileId}
          AND status = 'ACTIVE'
        """)
    FileUploadResponse findByFileId(
            @Param("fileId") Long fileId
    );
}
