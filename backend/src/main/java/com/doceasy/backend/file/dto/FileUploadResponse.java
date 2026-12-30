package com.doceasy.backend.file.dto;

import java.time.LocalDateTime;

public record FileUploadResponse(
        Long fileId,
        String originalFileName,
        String fileCategory,
        String ownerType,
        Long organizationId,
        Long fileSize,
        String contentType,
        String status,
        LocalDateTime createdAt
) {
}
