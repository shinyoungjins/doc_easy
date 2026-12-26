
import api from './axios'
import type {
    LoginRequest,
    LoginResponse,
    MemberResponse,
} from '../types/auth'

export const authApi = {
    async login(
        request: LoginRequest,
    ): Promise<LoginResponse> {
        const response = await api.post<LoginResponse>(
            '/members/login',
            request,
        )

        return response.data
    },

    async getMe(): Promise<MemberResponse> {
        const response = await api.get<MemberResponse>(
            '/members/me',
        )

        return response.data
    },
}
