
import { createContext, useContext } from 'react'

import type {
    LoginRequest,
    MemberResponse,
} from '../types/auth'

interface AuthContextType {
    member: MemberResponse | null
    isAuthenticated: boolean
    isLoading: boolean
    login: (request: LoginRequest) => Promise<MemberResponse>
    logout: () => Promise<void>
    withdraw: (password: string) => Promise<void>
}

export const AuthContext =
    createContext<AuthContextType | null>(null)

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error(
            'AuthProvider 내부에서 사용해야 합니다.',
        )
    }

    return context
}
