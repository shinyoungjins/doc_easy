
import { useState, useCallback } from 'react'
import type { ReactNode } from 'react'
import { AuthModalContext } from './AuthModalContext'
import type { AuthModalType } from './AuthModalContext'

interface AuthModalProviderProps {
    children: ReactNode
}

export default function AuthModalProvider({
                                              children,
                                          }: AuthModalProviderProps) {
    const [modalType, setModalType] =
        useState<AuthModalType>(null)

    const openLogin = useCallback(() => {
        setModalType('login')
    }, [])

    const openSignup = useCallback(() => {
        setModalType('signup')
    }, [])

    const openForgotPassword = useCallback(() => {
        setModalType('forgotPassword')
    }, [])

    const closeModal = useCallback(() => {
        setModalType(null)
    }, [])

    return (
        <AuthModalContext.Provider
            value={{
                modalType,
                openLogin,
                openSignup,
                openForgotPassword,
                closeModal,
            }}
        >
            {children}
        </AuthModalContext.Provider>
    )
}
