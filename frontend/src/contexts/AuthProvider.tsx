
import { useState, useCallback } from 'react'
import type { ReactNode } from 'react'

import { AuthContext } from './AuthContext'
import { authApi } from '../api/authApi'
import { token } from '../utils/token'

import type {
    LoginRequest,
    MemberResponse,
} from '../types/auth'

interface AuthProviderProps {
    children: ReactNode
}

export default function AuthProvider({
                                         children,
                                     }: AuthProviderProps) {

    const [member, setMember] =
        useState<MemberResponse | null>(null)

    const [isLoading, setIsLoading] =
        useState(false)

    const isAuthenticated = member !== null

    // 로그인
    const login = useCallback(
        async (request: LoginRequest) => {

            setIsLoading(true)

            try {
                // 로그인 API 호출
                const response = await authApi.login(request)

                if (!response.accessToken) {
                    throw new Error('Access Token이 없습니다.')
                }

                // Access Token 저장
                token.setAccessToken(response.accessToken)

                // 로그인 사용자 정보 조회
                const memberInfo = await authApi.getMe()

                // 인증 상태 업데이트
                setMember(memberInfo)

            } catch (error) {

                token.clear()
                setMember(null)

                throw error

            } finally {

                setIsLoading(false)

            }
        },
        [],
    )

    // 로그아웃
    const logout = useCallback(() => {

        token.clear()
        setMember(null)

    }, [])

    return (
        <AuthContext.Provider
            value={{
                member,
                isAuthenticated,
                isLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
