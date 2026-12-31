
import api from './axios'

// =====================================================
// 워크스페이스 기본 정보
// =====================================================

export interface Organization {
    organizationId: number
    organizationName: string
    role: 'OWNER' | 'USER'
    memberCount: number
}

// =====================================================
// 워크스페이스 상세 정보
// =====================================================

export interface OrganizationDetail {
    organizationId: number
    organizationName: string
    description: string | null
    status: string
    memberCount: number
}

// =====================================================
// 워크스페이스 생성 요청 및 응답
// =====================================================

export interface OrganizationCreateRequest {
    organizationName: string
    description: string
}

export interface OrganizationCreateResponse {
    organizationId: number
    status: string
    message: string
}

// =====================================================
// 워크스페이스 정보 수정 요청
// =====================================================

export interface OrganizationUpdateRequest {
    organizationName: string
    description: string
}

// =====================================================
// 워크스페이스 회원 정보
// =====================================================

export interface OrganizationMember {
    memberId: number
    memberName: string
    email: string
    role: 'OWNER' | 'USER'
    membershipStatus: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'WITHDRAWN'
    memberStatus: string
    joinedAt: string | null
}

// =====================================================
// 워크스페이스 회원 이력 정보
// =====================================================

export interface OrganizationMemberHistory {
    historyId: number
    targetMemberId: number | null
    targetMemberName: string | null
    targetEmail: string | null
    actorMemberId: number
    actorMemberName: string
    eventType:
        | 'INVITED'
        | 'JOINED'
        | 'INVITATION_CANCELLED'
        | 'INVITATION_REJECTED'
        | 'REMOVED'
        | 'ROLE_CHANGED'
    previousRole: string | null
    newRole: string | null
    previousStatus: string | null
    newStatus: string | null
    description: string | null
    createdAt: string
}

// =====================================================
// 워크스페이스 초대 정보
// =====================================================

export interface OrganizationInvitation {
    invitationId: number
    email: string
    status: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'CANCELLED'
    expiresAt: string
    createdAt: string
}

// =====================================================
// 워크스페이스 초대 수락 결과
// =====================================================

export interface OrganizationInvitationAcceptance {
    message: string
    organizationId: number
    organizationName: string
}

// =====================================================
// 워크스페이스 관련 API
// =====================================================

export const organizationApi = {

    // -------------------------------------------------
    // 새 워크스페이스 생성
    // -------------------------------------------------

    async createWorkspace(
        request: OrganizationCreateRequest,
    ): Promise<OrganizationCreateResponse> {
        const response = await api.post<OrganizationCreateResponse>(
            '/organizations',
            request,
        )

        return response.data
    },

    // -------------------------------------------------
    // 내 워크스페이스 목록 조회
    // -------------------------------------------------

    async getMyOrganizations(): Promise<Organization[]> {
        const response = await api.get<Organization[]>(
            '/organizations/my',
        )

        return response.data
    },

    // -------------------------------------------------
    // 워크스페이스 상세 정보 조회
    // -------------------------------------------------

    async getOrganization(
        organizationId: number,
    ): Promise<OrganizationDetail> {
        const response = await api.get<OrganizationDetail>(
            `/organizations/${organizationId}`,
        )

        return response.data
    },

    // -------------------------------------------------
    // 워크스페이스 정보 수정
    // OWNER만 수정 가능
    // -------------------------------------------------

    async updateOrganization(
        organizationId: number,
        request: OrganizationUpdateRequest,
    ): Promise<void> {
        await api.put(
            `/organizations/${organizationId}`,
            request,
        )
    },

    // -------------------------------------------------
    // 워크스페이스 회원 목록 조회
    // -------------------------------------------------

    async getMembers(
        organizationId: number,
    ): Promise<OrganizationMember[]> {
        const response = await api.get<OrganizationMember[]>(
            `/organizations/${organizationId}/members`,
        )

        return response.data
    },

    // -------------------------------------------------
    // 워크스페이스 회원 소속 해제
    // -------------------------------------------------

    async removeMember(
        organizationId: number,
        memberId: number,
    ): Promise<void> {
        await api.delete(
            `/organizations/${organizationId}/members/${memberId}`,
        )
    },

    // -------------------------------------------------
    // 워크스페이스 회원 이력 조회
    // -------------------------------------------------

    async getMemberHistory(
        organizationId: number,
    ): Promise<OrganizationMemberHistory[]> {
        const response = await api.get<OrganizationMemberHistory[]>(
            `/organizations/${organizationId}/members/history`,
        )

        return response.data
    },

    // =================================================
    // 워크스페이스 초대 API
    // =================================================

    // -------------------------------------------------
    // 회원 초대 발송
    // -------------------------------------------------

    async sendInvitation(
        organizationId: number,
        email: string,
    ): Promise<void> {
        await api.post(
            `/organizations/${organizationId}/invitations`,
            { email },
        )
    },

    // -------------------------------------------------
    // 초대 목록 조회
    // -------------------------------------------------

    async getInvitations(
        organizationId: number,
    ): Promise<OrganizationInvitation[]> {
        const response = await api.get<OrganizationInvitation[]>(
            `/organizations/${organizationId}/invitations`,
        )

        return response.data
    },

    // -------------------------------------------------
    // 초대 취소
    // -------------------------------------------------

    async cancelInvitation(
        organizationId: number,
        invitationId: number,
    ): Promise<void> {
        await api.delete(
            `/organizations/${organizationId}/invitations/${invitationId}`,
        )
    },

    // -------------------------------------------------
    // 초대 수락
    // -------------------------------------------------

    async acceptInvitation(
        token: string,
    ): Promise<OrganizationInvitationAcceptance> {
        const response = await api.post<OrganizationInvitationAcceptance>(
            '/organizations/invitations/accept',
            { token },
        )

        return response.data
    },
}
