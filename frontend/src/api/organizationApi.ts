
import api from './axios'

export interface Organization {
    organizationId: number
    organizationName: string
    organizationType: 'COMPANY' | 'PERSONAL'
    role: 'OWNER' | 'USER'
    memberCount: number
}

export const organizationApi = {

    async getMyOrganizations(): Promise<Organization[]> {
        const response = await api.get<Organization[]>(
            '/organizations/my',
        )

        return response.data
    },
}
