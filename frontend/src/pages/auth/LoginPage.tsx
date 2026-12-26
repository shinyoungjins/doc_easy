
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import Logo from '../../components/common/Logo'
import { useAuthModal } from '../../contexts/AuthModalContext'

export default function LoginPage() {
    const { openSignup, openForgotPassword } = useAuthModal()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [message, setMessage] = useState('')

    const handleLogin = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setMessage('로그인 API 연동 준비 중입니다.')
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
                    doco와 함께 문서 작성을 시작하세요.
                </p>
            </div>

            {/* 로그인 폼 */}
            <form onSubmit={handleLogin} className="space-y-4">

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
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="이메일을 입력하세요"
                            required
                            className="h-12 w-full rounded-xl border border-slate-200 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>
                </div>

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
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="비밀번호를 입력하세요"
                            required
                            className="h-12 w-full rounded-xl border border-slate-200 pl-11 pr-11 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <button
                            type="button"
                            aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                <div className="flex justify-end text-sm">
                    <button
                        type="button"
                        onClick={openForgotPassword}
                        className="text-slate-500 hover:text-blue-600"
                    >
                        비밀번호 찾기
                    </button>
                </div>

                {message && (
                    <p role="status" className="text-center text-sm text-slate-500">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    className="h-12 w-full rounded-xl bg-blue-600 font-semibold text-white transition hover:bg-blue-700 active:scale-[0.99]"
                >
                    로그인
                </button>
            </form>

            {/* 간편 로그인 */}
            <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400">
          간편 로그인
        </span>
                <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="space-y-2.5">

                <button
                    type="button"
                    onClick={() => setMessage('카카오 로그인 준비 중입니다.')}
                    className="h-11 w-full rounded-xl bg-[#FEE500] text-sm font-semibold text-[#191919] transition hover:brightness-95"
                >
                    카카오로 시작하기
                </button>

                <button
                    type="button"
                    onClick={() => setMessage('네이버 로그인 준비 중입니다.')}
                    className="h-11 w-full rounded-xl bg-[#03C75A] text-sm font-semibold text-white transition hover:brightness-95"
                >
                    네이버로 시작하기
                </button>

                <button
                    type="button"
                    onClick={() => setMessage('구글 로그인 준비 중입니다.')}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    Google로 시작하기
                </button>

            </div>

            {/* 회원가입 */}
            <div className="mt-7 text-center text-sm text-slate-500">
                아직 회원이 아니신가요?

                <button
                    type="button"
                    onClick={openSignup}
                    className="ml-2 font-semibold text-blue-600 hover:underline"
                >
                    회원가입
                </button>
            </div>

        </div>
    )
}
