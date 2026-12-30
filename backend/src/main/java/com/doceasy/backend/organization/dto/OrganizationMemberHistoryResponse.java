
package com.doceasy.backend.organization.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 조직 회원 이력 조회 응답 DTO
 * 조직에서 발생한 회원 관련 이력을 프론트엔드에 전달한다.
 */
@Getter
@Setter
@NoArgsConstructor
public class OrganizationMemberHistoryResponse {

    // 이력 고유 번호
    private Long historyId;

    // 이력 대상 회원 ID
    private Long targetMemberId;

    // 이력 대상 회원 이름
    private String targetMemberName;

    // 이력 대상 이메일
    private String targetEmail;

    // 작업 수행자 회원 ID
    private Long actorMemberId;

    // 작업 수행자 이름
    private String actorMemberName;

    // 이력 유형
    private String eventType;

    // 변경 전 권한
    private String previousRole;

    // 변경 후 권한
    private String newRole;

    // 변경 전 소속 상태
    private String previousStatus;

    // 변경 후 소속 상태
    private String newStatus;

    // 작업 상세 설명
    private String description;

    // 이력 발생 일시
    private LocalDateTime createdAt;
}
