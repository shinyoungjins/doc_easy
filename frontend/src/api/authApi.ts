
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

// Refresh Token 중복 요청 방지
let authRefreshPromise: Promise<RefreshResponse | null> | null = null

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

        if (!authRefreshPromise) {
            const currentPromise = (async () => {

                await ensureCsrfToken()

                const response = await api.post<RefreshResponse>(
                    '/members/refresh',
                )

                if (response.status === 204) {
                    return null
                }

                return response.data
            })()

            authRefreshPromise = currentPromise
        }

        const currentPromise = authRefreshPromise

        try {
            return await currentPromise
        } finally {
            if (authRefreshPromise === currentPromise) {
                authRefreshPromise = null
            }
        }
    },

    // 로그인 사용자 정보 조회
    async getMe(): Promise<MemberResponse> {

        const response = await api.get<MemberResponse>(
            '/members/me',
        )

        return response.data
    },

    // 회원정보 수정
    async updateMe(request: {
        memberName: string
        phone: string
    }): Promise<MemberResponse> {

        const response = await api.put<MemberResponse>(
            '/members/me',
            request,
        )

        return response.data
    },

    // 로그아웃
    async logout(): Promise<void> {

        await ensureCsrfToken()

        await api.post('/members/logout')
    },

    // 회원 탈퇴
    async withdraw(password: string): Promise<void> {

        await ensureCsrfToken()

        await api.post('/members/withdraw', {
            password,
        })
    },
}
