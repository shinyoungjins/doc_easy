
import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'

import { token } from '../utils/token'

import type {
    RefreshResponse,
    CsrfResponse,
} from '../types/auth'

const api = axios.create({
    baseURL: '/api',
    timeout: 10000,
    withCredentials: true,

    xsrfCookieName: 'XSRF-TOKEN',
    xsrfHeaderName: 'X-XSRF-TOKEN',
    withXSRFToken: true,

    headers: {
        'Content-Type': 'application/json',
    },
})

type RetryConfig = InternalAxiosRequestConfig & {
    _retry?: boolean
}

const CSRF_COOKIE_NAME = 'XSRF-TOKEN'
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN'

let csrfPromise: Promise<void> | null = null
let refreshPromise: Promise<string> | null = null

// 쿠키에서 CSRF 토큰 조회
function getCsrfCookie(): string | null {
    if (typeof document === 'undefined') {
        return null
    }

    const cookie = document.cookie
        .split('; ')
        .find((item) =>
            item.startsWith(`${CSRF_COOKIE_NAME}=`),
        )

    if (!cookie) {
        return null
    }

    return decodeURIComponent(
        cookie.substring(CSRF_COOKIE_NAME.length + 1),
    )
}

// CSRF 토큰 발급
async function requestCsrfToken(): Promise<void> {
    if (!csrfPromise) {
        const currentPromise = (async () => {
            const response = await api.get<CsrfResponse>(
                '/members/csrf',
            )

            const cookieToken = getCsrfCookie()

            token.setCsrfToken(
                cookieToken ?? response.data.token,
            )
        })()

        csrfPromise = currentPromise

        try {
            await currentPromise
        } finally {
            if (csrfPromise === currentPromise) {
                csrfPromise = null
            }
        }

        return
    }

    return csrfPromise
}

// CSRF 토큰 존재 여부 확인
async function ensureCsrfToken(): Promise<void> {
    const cookieToken = getCsrfCookie()

    if (cookieToken) {
        token.setCsrfToken(cookieToken)
        return
    }

    await requestCsrfToken()
}

// CSRF 토큰 강제 재발급
async function refreshCsrfToken(): Promise<void> {
    token.clearCsrfToken()

    await requestCsrfToken()
}

// Access Token 재발급
async function refreshAccessToken(): Promise<string> {
    const currentPromise =
        refreshPromise ??
        (refreshPromise = (async () => {
            await ensureCsrfToken()

            const response = await api.post<RefreshResponse>(
                '/members/refresh',
            )

            const newAccessToken = response.data.accessToken

            if (!newAccessToken) {
                throw new Error(
                    'Access Token 재발급에 실패했습니다.',
                )
            }

            token.setAccessToken(newAccessToken)

            return newAccessToken
        })())

    try {
        return await currentPromise
    } finally {
        if (refreshPromise === currentPromise) {
            refreshPromise = null
        }
    }
}

// 요청 인터셉터
api.interceptors.request.use(
    async (config) => {
        const accessToken = token.getAccessToken()

        if (accessToken) {
            config.headers.Authorization =
                `Bearer ${accessToken}`
        }

        const method = config.method?.toLowerCase()

        const requiresCsrf = [
            'post',
            'put',
            'patch',
            'delete',
        ].includes(method ?? '')

        if (requiresCsrf) {
            await ensureCsrfToken()

            const csrfToken =
                getCsrfCookie() ?? token.getCsrfToken()

            if (csrfToken) {
                config.headers.set(
                    CSRF_HEADER_NAME,
                    csrfToken,
                )
            }
        }

        return config
    },
    (error) => Promise.reject(error),
)

// 응답 인터셉터
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest =
            error.config as RetryConfig | undefined

        if (
            !originalRequest ||
            error.response?.status !== 401
        ) {
            return Promise.reject(error)
        }

        const url = originalRequest.url ?? ''

        // 인증 관련 API는 자동 재발급 대상에서 제외
        const excludedUrls = [
            '/members/login',
            '/members/refresh',
            '/members/logout',
            '/members/csrf',
        ]

        if (
            excludedUrls.some((path) =>
                url.includes(path),
            ) ||
            originalRequest._retry
        ) {
            return Promise.reject(error)
        }

        originalRequest._retry = true

        try {
            const newAccessToken =
                await refreshAccessToken()

            originalRequest.headers.set(
                'Authorization',
                `Bearer ${newAccessToken}`,
            )

            return api(originalRequest)

        } catch (refreshError) {
            token.clearAll()

            return Promise.reject(refreshError)
        }
    },
)

export {
    ensureCsrfToken,
    refreshCsrfToken,
    refreshAccessToken,
}

export default api
