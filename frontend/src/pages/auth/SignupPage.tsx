
import { useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    User,
    Phone,
    LoaderCircle,
    CheckCircle2,
} from 'lucide-react'

import Logo from '../../components/common/Logo'
import { authApi } from '../../api/authApi'
import { useAuthModal } from '../../contexts/AuthModalContext'

export default function SignupPage() {

    const { openLogin } = useAuthModal()

    const [email, setEmail] = useState('')
    const [emailDuplicateError, setEmailDuplicateError] = useState('')

    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [memberName, setMemberName] = useState('')
    const [phone, setPhone] = useState('')

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const [isLoading, setIsLoading] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    // 이메일 형식 검사
    const emailValid =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
        email.trim().length <= 255

    // 비밀번호 검사: 기본형 8~50자
    const passwordValid =
        password.length >= 8 &&
        password.length <= 50

    // 비밀번호 일치 검사
    const passwordMatch =
        password.length > 0 &&
        confirmPassword.length > 0 &&
        password === confirmPassword

    // 이름 검사
    const nameValid =
        memberName.trim().length > 0 &&
        memberName.trim().length <= 100

    // 전화번호 검사 (선택 입력)
    const phoneValid =
        phone === '' ||
        /^01[016789]-\d{3,4}-\d{4}$/.test(phone)

    // 전체 입력 검증
    const formValid =
        emailValid &&
        !emailDuplicateError &&
        passwordValid &&
        passwordMatch &&
        nameValid &&
        phoneValid

    // 전화번호 자동 하이픈
    const formatPhone = (value: string) => {

        const numbers = value.replace(/\D/g, '').slice(0, 11)

        if (numbers.length <= 3) {
            return numbers
        }

        if (numbers.length <= 7) {
            return `${numbers.slice(0, 3)}-${numbers.slice(3)}`
        }

        return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`
    }

    // 이메일 변경
    const handleEmailChange = (value: string) => {

        setEmail(value)
        setEmailDuplicateError('')
        setError('')
    }

    // 이름 변경
    const handleNameChange = (value: string) => {

        setMemberName(value)
        setError('')
    }

    // 회원가입
    const handleSignup = async (
        event: FormEvent<HTMLFormElement>,
    ) => {

        event.preventDefault()

        if (!formValid || isLoading) return

        setError('')
        setEmailDuplicateError('')
        setMessage('')
        setIsLoading(true)

        try {

            const response = await authApi.signup({
                email: email.trim(),
                password,
                memberName: memberName.trim(),
                phone,
            })

            setIsSuccess(true)

            setMessage(
                response.message || '회원가입이 완료되었습니다.',
            )

        } catch (err) {

            if (axios.isAxiosError(err)) {

                const status = err.response?.status

                if (status === 409) {

                    setEmailDuplicateError(
                        '이미 가입된 이메일입니다.',
                    )

                } else if (status === 400) {

                    setError(
                        '입력한 정보를 다시 확인해 주세요.',
                    )

                } else if (status === 500) {

                    setError(
                        '서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
                    )

                } else if (!err.response) {

                    setError(
                        '서버에 연결할 수 없습니다. 네트워크를 확인해 주세요.',
                    )

                } else {

                    setError(
                        '회원가입 처리 중 오류가 발생했습니다.',
                    )
                }

            } else {

                setError(
                    '회원가입 처리 중 오류가 발생했습니다.',
                )
            }

        } finally {

            setIsLoading(false)
        }
    }

    // 회원가입 성공
    if (isSuccess) {

        return (
            <div className="py-8 text-center">

                <div className="mb-5 flex justify-center">
                    <CheckCircle2
                        size={56}
                        className="text-green-500"
                    />
                </div>

                <h2 className="text-2xl font-bold text-slate-900">
                    회원가입 완료
                </h2>

                <p className="mt-3 text-sm text-slate-500">
                    {message}
                </p>

                <button
                    type="button"
                    onClick={openLogin}
                    className="mt-8 w-full rounded-xl bg-blue-600
                    py-3 font-semibold text-white transition
                    hover:bg-blue-700"
                >
                    로그인하기
                </button>

            </div>
        )
    }

    return (
        <div className="py-2">

            <div className="mb-7 text-center">

                <div className="mb-5 flex justify-center">
                    <Logo />
                </div>

                <h2 className="text-2xl font-bold text-slate-900">
                    회원가입
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    doc_easy와 함께 시작해 보세요.
                </p>

            </div>

            <form
                onSubmit={handleSignup}
                className="space-y-4"
            >

                {/* 이메일 */}
                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        이메일
                    </label>

                    <div className="relative">
                        <Mail
                            size={18}
                            className="absolute left-3 top-1/2
                            -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => handleEmailChange(e.target.value)}
                            placeholder="example@email.com"
                            maxLength={255}
                            autoComplete="email"
                            required
                            className={`w-full rounded-xl border py-3 pl-10 pr-4
                            outline-none transition focus:ring-2
                            ${emailDuplicateError || (email.length > 0 && !emailValid)
                                ? 'border-red-400 focus:ring-red-100'
                                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                            }`}
                        />
                    </div>

                    {emailDuplicateError ? (

                        <p className="mt-1.5 text-xs font-medium text-red-500">
                            {emailDuplicateError}
                        </p>

                    ) : email.length > 0 && (

                        <p className={`mt-1.5 text-xs ${
                            emailValid ? 'text-green-600' : 'text-red-500'
                        }`}>
                            {emailValid
                                ? '올바른 이메일 형식입니다.'
                                : '올바른 이메일 주소를 입력해 주세요.'}
                        </p>

                    )}
                </div>

                {/* 비밀번호 */}
                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        비밀번호
                    </label>

                    <div className="relative">
                        <Lock
                            size={18}
                            className="absolute left-3 top-1/2
                            -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="8~50자 입력"
                            minLength={8}
                            maxLength={50}
                            autoComplete="new-password"
                            required
                            className={`w-full rounded-xl border py-3 pl-10 pr-12
                            outline-none transition focus:ring-2
                            ${password.length > 0 && !passwordValid
                                ? 'border-red-400 focus:ring-red-100'
                                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                            }`}
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2
                            -translate-y-1/2 text-slate-400"
                        >
                            {showPassword
                                ? <EyeOff size={18} />
                                : <Eye size={18} />
                            }
                        </button>
                    </div>

                    {password.length > 0 && !passwordValid && (
                        <p className="mt-1.5 text-xs text-red-500">
                            비밀번호는 8~50자로 입력해 주세요.
                        </p>
                    )}
                </div>

                {/* 비밀번호 확인 */}
                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        비밀번호 확인
                    </label>

                    <div className="relative">
                        <Lock
                            size={18}
                            className="absolute left-3 top-1/2
                            -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="비밀번호를 다시 입력해 주세요."
                            autoComplete="new-password"
                            required
                            className={`w-full rounded-xl border py-3 pl-10 pr-12
                            outline-none transition focus:ring-2
                            ${confirmPassword.length > 0 && !passwordMatch
                                ? 'border-red-400 focus:ring-red-100'
                                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                            }`}
                        />

                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2
                            -translate-y-1/2 text-slate-400"
                        >
                            {showConfirmPassword
                                ? <EyeOff size={18} />
                                : <Eye size={18} />
                            }
                        </button>
                    </div>

                    {confirmPassword.length > 0 && !passwordMatch && (
                        <p className="mt-1.5 text-xs font-medium text-red-500">
                            비밀번호가 일치하지 않습니다.
                        </p>
                    )}

                    {passwordMatch && (
                        <p className="mt-1.5 text-xs font-medium text-green-600">
                            비밀번호가 일치합니다.
                        </p>
                    )}
                </div>

                {/* 이름 */}
                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        이름
                    </label>

                    <div className="relative">
                        <User
                            size={18}
                            className="absolute left-3 top-1/2
                            -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={memberName}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="이름을 입력해 주세요."
                            maxLength={100}
                            autoComplete="name"
                            required
                            className={`w-full rounded-xl border py-3 pl-10 pr-4
                            outline-none transition focus:ring-2
                            ${memberName.length > 0 && !nameValid
                                ? 'border-red-400 focus:ring-red-100'
                                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                            }`}
                        />
                    </div>

                    {memberName.length > 0 && !nameValid && (
                        <p className="mt-1.5 text-xs font-medium text-red-500">
                            이름은 공백만 입력할 수 없으며 100자 이하여야 합니다.
                        </p>
                    )}
                </div>

                {/* 휴대폰 번호 */}
                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        휴대폰 번호
                        <span className="ml-1 font-normal text-slate-400">
                            (선택)
                        </span>
                    </label>

                    <div className="relative">
                        <Phone
                            size={18}
                            className="absolute left-3 top-1/2
                            -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) =>
                                setPhone(formatPhone(e.target.value))
                            }
                            placeholder="010-0000-0000"
                            maxLength={13}
                            autoComplete="tel"
                            className={`w-full rounded-xl border py-3 pl-10 pr-4
                            outline-none transition focus:ring-2
                            ${!phoneValid
                                ? 'border-red-400 focus:ring-red-100'
                                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                            }`}
                        />
                    </div>

                    {phone.length > 0 && (
                        <p className={`mt-1.5 text-xs ${
                            phoneValid ? 'text-green-600' : 'text-red-500'
                        }`}>
                            {phoneValid
                                ? '올바른 휴대폰 번호입니다.'
                                : '올바른 휴대폰 번호를 입력해 주세요. (예: 010-1234-5678)'}
                        </p>
                    )}
                </div>

                {/* 기타 오류 메시지 */}
                {error && (
                    <div className="rounded-lg bg-red-50
                    px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* 회원가입 버튼 */}
                <button
                    type="submit"
                    disabled={!formValid || isLoading}
                    className="flex w-full items-center justify-center
                    gap-2 rounded-xl bg-blue-600 py-3.5
                    font-semibold text-white transition
                    hover:bg-blue-700
                    disabled:cursor-not-allowed
                    disabled:bg-slate-300
                    disabled:text-slate-500"
                >
                    {isLoading ? (
                        <>
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                            가입 처리 중...
                        </>
                    ) : (
                        '회원가입'
                    )}
                </button>

            </form>

            <div className="mt-6 text-center text-sm text-slate-500">
                이미 계정이 있으신가요?

                <button
                    type="button"
                    onClick={openLogin}
                    className="ml-2 font-semibold text-blue-600
                    hover:text-blue-700"
                >
                    로그인
                </button>
            </div>

        </div>
    )
}
