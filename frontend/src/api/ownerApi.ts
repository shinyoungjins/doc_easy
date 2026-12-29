
import api from './axios'

export interface OwnerApplicationRequest {
    organizationName: string
    organizationType: 'COMPANY' | 'PERSONAL'
    businessNumber: string
    representativeName: string
    contactEmail: string
    applicationReason: string
}

export interface OwnerApplicationResponse {
    applicationId: number
    status: string
    message: string
}

export const ownerApi = {
    async apply(
        request: OwnerApplicationRequest,
    ): Promise<OwnerApplicationResponse> {
        const response = await api.post<OwnerApplicationResponse>(
            '/owner/applications',
            request,
        )

        return response.data
    },
}
