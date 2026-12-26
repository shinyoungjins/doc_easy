
import { createContext, useContext } from 'react'

export type AuthModalType =
    | 'login'
    | 'signup'
    | 'forgotPassword'
    | null

interface AuthModalContextType {
    modalType: AuthModalType
    openLogin: () => void
    openSignup: () => void
    openForgotPassword: () => void
    closeModal: () => void
}

export const AuthModalContext =
    createContext<AuthModalContextType | null>(null)

export function useAuthModal() {
    const context = useContext(AuthModalContext)

    if (!context) {
        throw new Error(
            'AuthModalProvider 내부에서 사용해야 합니다.',
        )
    }

    return context
}
