
import api from './axios'

export interface OwnerApplication {
    applicationId: number
    memberId: number
    email: string
    memberName: string
    organizationName: string
    organizationType: 'COMPANY' | 'PERSONAL'
    status: 'PENDING' | 'APPROVED' | 'REJECTED'
    appliedAt: string
}

export interface OwnerApplicationDetail extends OwnerApplication {
    businessNumber: string | null
    representativeName: string | null
    contactEmail: string | null
    applicationReason: string | null
    reviewedBy: number | null
    reviewedAt: string | null
    rejectionReason: string | null
}

export const adminOwnerApplicationApi = {

    // 신청 목록
    async getList(): Promise<OwnerApplication[]> {
        const response = await api.get<OwnerApplication[]>(
            '/admin/owner-applications',
        )

        return response.data
    },

    // 신청 상세
    async getDetail(
        applicationId: number,
    ): Promise<OwnerApplicationDetail> {
        const response = await api.get<OwnerApplicationDetail>(
            `/admin/owner-applications/${applicationId}`,
        )

        return response.data
    },

    // 개별 승인
    async approve(applicationId: number): Promise<void> {
        await api.post(
            `/admin/owner-applications/${applicationId}/approve`,
        )
    },

    // 개별 반려
    async reject(
        applicationId: number,
        rejectionReason: string,
    ): Promise<void> {
        await api.post(
            `/admin/owner-applications/${applicationId}/reject`,
            { rejectionReason },
        )
    },

    // 선택 항목 일괄 승인
    async bulkApprove(applicationIds: number[]): Promise<{
        message: string
        approvedCount: number
    }> {
        const response = await api.post(
            '/admin/owner-applications/bulk-approve',
            { applicationIds },
        )

        return response.data
    },
}
