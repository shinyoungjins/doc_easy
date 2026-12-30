
package com.doceasy.backend.file.controller;

import com.doceasy.backend.file.dto.FileUploadResponse;
import com.doceasy.backend.file.service.FileStorageService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<FileUploadResponse> upload(
            @AuthenticationPrincipal Long memberId,

            @RequestParam String ownerType,

            @RequestParam(required = false)
            Long organizationId,

            @RequestParam String fileCategory,

            @RequestPart("file")
            MultipartFile file
    ) {

        FileUploadResponse response =
                fileStorageService.upload(
                        memberId,
                        ownerType,
                        organizationId,
                        fileCategory,
                        file
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
