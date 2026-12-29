
import { useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'

import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    LoaderCircle,
} from 'lucide-react'

import Logo from '../../components/common/Logo'
import { useAuth } from '../../contexts/AuthContext'
import { useAuthModal } from '../../contexts/AuthModalContext'

export default function LoginPage() {

    const { login, isLoading } = useAuth()

    const {
        closeModal,
        openSignup,
        openForgotPassword,
    } = useAuthModal()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    // 로그인 처리
    const handleLogin = async (
        event: FormEvent<HTMLFormElement>,
    ) => {

        event.preventDefault()

        if (isLoading) return

        setError('')
        setMessage('')

        try {

            const memberInfo = await login({
                email: email.trim(),
                password,
            })

            // 관리자 로그인 시 관리자 페이지 이동
            if (memberInfo.systemRole === 'ADMIN') {
                window.location.assign('/admin')
                return
            }

            // 일반 회원은 기존 화면 유지
            closeModal()

        } catch (err) {

            if (axios.isAxiosError(err)) {

                const status = err.response?.status

                if (status === 401 || status === 403) {
                    setError(
                        '이메일 또는 비밀번호를 확인해 주세요.',
                    )
                } else if (status === 400) {
                    setError(
                        '로그인 정보를 다시 확인해 주세요.',
                    )
                } else if (status === 429) {
                    setError(
                        '잠시 후 다시 시도해 주세요.',
                    )
                } else if (!err.response) {
                    setError(
                        '서버에 연결할 수 없습니다.',
                    )
                } else {
                    setError(
                        '로그인 처리 중 오류가 발생했습니다.',
                    )
                }

            } else {

                setError(
                    '로그인 정보를 처리하지 못했습니다.',
                )
            }
        }
    }

    // 소셜 로그인
    const handleSocialLogin = (provider: string) => {
        setError('')
        setMessage(
            `${provider} 로그인은 준비 중입니다.`,
        )
    }

    return (
        <div className="w-full">

            {/* 로고 및 제목 */}
            <div className="mb-8 text-center">

                <div className="mb-5 flex justify-center">
                    <Logo size={44} />
                </div>

                <h1 className="text-2xl font-bold text-slate-900">
                    다시 만나서 반갑습니다.
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    doc_easy와 함께 문서 작성을 시작하세요.
                </p>

            </div>

            {/* 로그인 폼 */}
            <form
                onSubmit={handleLogin}
                className="space-y-4"
                aria-busy={isLoading}
            >

                {/* 이메일 */}
                <div>

                    <label
                        htmlFor="login-email"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        이메일
                    </label>

                    <div className="relative">

                        <Mail
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={event => {
                                setEmail(event.target.value)
                                setError('')
                            }}
                            placeholder="이메일을 입력하세요."
                            disabled={isLoading}
                            required
                            className="h-12 w-full rounded-xl border border-slate-200 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                        />

                    </div>

                </div>

                {/* 비밀번호 */}
                <div>

                    <label
                        htmlFor="login-password"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        비밀번호
                    </label>

                    <div className="relative">

                        <Lock
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={event => {
                                setPassword(event.target.value)
                                setError('')
                            }}
                            placeholder="비밀번호를 입력하세요."
                            disabled={isLoading}
                            required
                            className="h-12 w-full rounded-xl border border-slate-200 pl-11 pr-11 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                        />

                        <button
                            type="button"
                            aria-label={
                                showPassword
                                    ? '비밀번호 숨기기'
                                    : '비밀번호 표시'
                            }
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                            {showPassword
                                ? <EyeOff size={18} />
                                : <Eye size={18} />
                            }
                        </button>

                    </div>

                </div>

                {/* 비밀번호 찾기 */}
                <div className="flex justify-end text-sm">

                    <button
                        type="button"
                        onClick={openForgotPassword}
                        disabled={isLoading}
                        className="text-slate-500 hover:text-blue-600"
                    >
                        비밀번호 찾기
                    </button>

                </div>

                {/* 오류 메시지 */}
                {error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                    >
                        {error}
                    </div>
                )}

                {/* 로그인 버튼 */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 font-semibold text-white transition duration-150 hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >

                    {isLoading ? (
                        <>
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                            로그인 중...
                        </>
                    ) : (
                        '로그인'
                    )}

                </button>

            </form>

            {/* 간편 로그인 구분선 */}
            <div className="my-6 flex items-center gap-4">

                <div className="h-px flex-1 bg-slate-200" />

                <span className="text-xs text-slate-400">
                    간편 로그인
                </span>

                <div className="h-px flex-1 bg-slate-200" />

            </div>

            {/* 소셜 로그인 */}
            <div className="space-y-2.5">

                <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleSocialLogin('카카오')}
                    className="h-11 w-full rounded-xl bg-[#FEE500] text-sm font-semibold text-[#191919] transition hover:brightness-95"
                >
                    카카오로 시작하기
                </button>

                <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleSocialLogin('네이버')}
                    className="h-11 w-full rounded-xl bg-[#03C75A] text-sm font-semibold text-white transition hover:brightness-95"
                >
                    네이버로 시작하기
                </button>

                <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleSocialLogin('Google')}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    Google로 시작하기
                </button>

            </div>

            {message && (
                <p
                    role="status"
                    className="mt-4 text-center text-sm text-slate-500"
                >
                    {message}
                </p>
            )}

            {/* 회원가입 */}
            <div className="mt-7 text-center text-sm text-slate-500">

                아직 회원이 아니신가요?

                <button
                    type="button"
                    disabled={isLoading}
                    onClick={openSignup}
                    className="ml-2 font-semibold text-blue-600 hover:underline"
                >
                    회원가입
                </button>

            </div>

        </div>
    )
}
