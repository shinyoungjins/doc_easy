
import {
    useState,
    useCallback,
    useEffect,
} from 'react'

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
        useState(true)

    const isAuthenticated = member !== null

    // 새로고침 후 로그인 상태 복원
    useEffect(() => {

        let mounted = true

        const initializeAuth = async () => {

            try {

                const response = await authApi.refresh()

                if (!response) {
                    token.clearAll()

                    if (mounted) {
                        setMember(null)
                    }

                    return
                }

                token.setAccessToken(response.accessToken)

                const memberInfo = await authApi.getMe()

                if (!mounted) return

                setMember(memberInfo)

            } catch (error) {

                token.clearAll()

                if (mounted) {
                    setMember(null)
                }

                console.error(
                    '로그인 상태 복원 실패:',
                    error,
                )

            } finally {

                if (mounted) {
                    setIsLoading(false)
                }
            }
        }

        initializeAuth()

        return () => {
            mounted = false
        }

    }, [])

    // 로그인
    const login = useCallback(
        async (
            request: LoginRequest,
        ): Promise<MemberResponse> => {

            setIsLoading(true)

            try {

                const response = await authApi.login(request)

                token.setAccessToken(response.accessToken)

                const memberInfo = await authApi.getMe()

                setMember(memberInfo)

                // 로그인한 회원 정보 반환
                return memberInfo

            } catch (error) {

                token.clearAll()
                setMember(null)

                throw error

            } finally {

                setIsLoading(false)

            }
        },
        [],
    )

    // 로그아웃
    const logout = useCallback(
        async () => {

            setIsLoading(true)

            try {

                await authApi.logout()

                token.clearAll()
                setMember(null)

            } catch (error) {

                throw error

            } finally {

                setIsLoading(false)

            }
        },
        [],
    )

    // 회원 탈퇴
    const withdraw = useCallback(
        async (password: string) => {

            try {

                await authApi.withdraw(password)

                // 탈퇴 성공 후 인증 정보 초기화
                token.clearAll()
                setMember(null)

            } catch (error) {

                throw error
            }
        },
        [],
    )

    // Context 전달
    return (
        <AuthContext.Provider
            value={{
                member,
                isAuthenticated,
                isLoading,
                login,
                logout,
                withdraw,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
