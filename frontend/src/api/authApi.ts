
import api, {
    ensureCsrfToken,
    refreshCsrfToken,
} from './axios'

import type {
    LoginRequest,
    LoginResponse,
    RefreshResponse,
    MemberResponse,
    SignupRequest,
    SignupResponse,
} from '../types/auth'

export const authApi = {

    // CSRF 토큰 확인
    async getCsrf(): Promise<void> {
        await ensureCsrfToken()
    },

    // 회원가입
    async signup(
        request: SignupRequest,
    ): Promise<SignupResponse> {

        const response = await api.post<SignupResponse>(
            '/members/signup',
            request,
        )

        return response.data
    },

    // 로그인
    async login(
        request: LoginRequest,
    ): Promise<LoginResponse> {

        await ensureCsrfToken()

        const response = await api.post<LoginResponse>(
            '/members/login',
            request,
        )

        await refreshCsrfToken()

        return response.data
    },

    // Access Token 재발급
    async refresh(): Promise<RefreshResponse | null> {

        await ensureCsrfToken()

        const response = await api.post<RefreshResponse>(
            '/members/refresh',
        )

        if (response.status === 204) {
            return null
        }

        return response.data
    },

    // 로그인 사용자 정보 조회
    async getMe(): Promise<MemberResponse> {

        const response = await api.get<MemberResponse>(
            '/members/me',
        )

        return response.data
    },

    // 로그아웃
    async logout(): Promise<void> {

        await ensureCsrfToken()

        await api.post('/members/logout')
    },
}
