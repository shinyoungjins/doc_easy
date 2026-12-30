
package com.doceasy.backend.file.service;

import com.doceasy.backend.file.dto.FileUploadResponse;
import com.doceasy.backend.file.mapper.FileAssetMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectResponse;
import software.amazon.awssdk.core.sync.RequestBody;

import java.io.IOException;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileStorageService {

    private final S3Client s3Client;
    private final FileAssetMapper fileAssetMapper;

    @Value("${cloudflare.r2.bucket}")
    private String bucketName;

    private static final long MAX_FILE_SIZE =
            20L * 1024 * 1024;

    private static final Set<String> ALLOWED_CATEGORIES =
            Set.of(
                    "TEMPLATE",
                    "DOCUMENT",
                    "ATTACHMENT",
                    "PROFILE_IMAGE"
            );

    private static final Set<String> BLOCKED_EXTENSIONS =
            Set.of(
                    "exe", "dll", "bat", "cmd",
                    "sh", "ps1", "msi", "com",
                    "scr", "jar", "js"
            );

    @Transactional
    public FileUploadResponse upload(
            Long memberId,
            String ownerType,
            Long organizationId,
            String fileCategory,
            MultipartFile file
    ) {

        validateFile(file);
        validateCategory(fileCategory);

        if (memberId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "로그인이 필요합니다."
            );
        }

        String normalizedOwnerType =
                ownerType == null
                        ? ""
                        : ownerType.trim().toUpperCase(Locale.ROOT);

        String normalizedCategory =
                fileCategory.trim().toUpperCase(Locale.ROOT);

        Long ownerMemberId = null;

        if ("PERSONAL".equals(normalizedOwnerType)) {

            if (organizationId != null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "개인 파일에는 조직 ID를 지정할 수 없습니다."
                );
            }

            ownerMemberId = memberId;

        } else if ("ORGANIZATION".equals(normalizedOwnerType)) {

            if (organizationId == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "조직 ID가 필요합니다."
                );
            }

            int membershipCount =
                    fileAssetMapper.countActiveOrganizationMember(
                            organizationId,
                            memberId
                    );

            if (membershipCount == 0) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "해당 조직의 활성 회원만 파일을 업로드할 수 있습니다."
                );
            }

        } else {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "올바르지 않은 파일 소유 유형입니다."
            );
        }

        String originalFileName =
                sanitizeFileName(file.getOriginalFilename());

        String extension = getExtension(originalFileName);

        if (BLOCKED_EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "업로드할 수 없는 파일 형식입니다."
            );
        }

        String contentType = file.getContentType();

        if (contentType == null || contentType.isBlank()) {
            contentType = "application/octet-stream";
        }

        String ownerId =
                "PERSONAL".equals(normalizedOwnerType)
                        ? String.valueOf(memberId)
                        : String.valueOf(organizationId);

        String objectKey =
                normalizedOwnerType.toLowerCase(Locale.ROOT)
                        + "/"
                        + ownerId
                        + "/"
                        + normalizedCategory.toLowerCase(Locale.ROOT)
                        + "/"
                        + UUID.randomUUID()
                        + (extension.isBlank() ? "" : "." + extension);

        boolean uploadedToR2 = false;

        try {

            PutObjectRequest request =
                    PutObjectRequest.builder()
                            .bucket(bucketName)
                            .key(objectKey)
                            .contentType(contentType)
                            .contentLength(file.getSize())
                            .build();

            PutObjectResponse uploadResponse =
                    s3Client.putObject(
                            request,
                            RequestBody.fromBytes(file.getBytes())
                    );

            uploadedToR2 = true;

            Long fileId = fileAssetMapper.insertFileAsset(
                    normalizedOwnerType,
                    ownerMemberId,
                    organizationId,
                    memberId,
                    normalizedCategory,
                    originalFileName,
                    objectKey,
                    contentType,
                    file.getSize(),
                    bucketName,
                    uploadResponse.eTag()
            );

            FileUploadResponse response =
                    fileAssetMapper.findByFileId(fileId);

            if (response == null) {
                throw new IllegalStateException(
                        "파일 등록 결과를 조회하지 못했습니다."
                );
            }

            return response;

        } catch (IOException e) {

            cleanupR2Object(uploadedToR2, objectKey);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "파일을 읽는 중 오류가 발생했습니다.",
                    e
            );

        } catch (RuntimeException e) {

            cleanupR2Object(uploadedToR2, objectKey);

            throw e;
        }
    }

    private void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "업로드할 파일을 선택해 주세요."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "파일은 최대 20MB까지 업로드할 수 있습니다."
            );
        }
    }

    private void validateCategory(String category) {

        if (category == null
                || !ALLOWED_CATEGORIES.contains(
                category.trim().toUpperCase(Locale.ROOT)
        )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "올바르지 않은 파일 분류입니다."
            );
        }
    }

    private String sanitizeFileName(String fileName) {

        if (fileName == null || fileName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "파일명이 올바르지 않습니다."
            );
        }

        String sanitized =
                fileName.replace("\\", "/");

        sanitized =
                sanitized.substring(
                        sanitized.lastIndexOf("/") + 1
                );

        sanitized =
                sanitized.replaceAll(
                        "[\\p{Cntrl}]",
                        ""
                ).trim();

        if (sanitized.isBlank() || sanitized.length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "파일명이 올바르지 않습니다."
            );
        }

        return sanitized;
    }

    private String getExtension(String fileName) {

        int index = fileName.lastIndexOf(".");

        if (index < 0 || index == fileName.length() - 1) {
            return "";
        }

        return fileName.substring(index + 1)
                .toLowerCase(Locale.ROOT);
    }

    private void cleanupR2Object(
            boolean uploadedToR2,
            String objectKey
    ) {

        if (!uploadedToR2) {
            return;
        }

        try {
            s3Client.deleteObject(builder ->
                    builder.bucket(bucketName)
                            .key(objectKey)
                            .build()
            );
        } catch (Exception cleanupException) {
            // 실제 삭제 실패는 운영 로그 및 재처리 대상으로 남겨야 합니다.
        }
    }
}
