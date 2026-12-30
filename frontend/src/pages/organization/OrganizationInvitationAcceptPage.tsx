
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'

import {
    Mail,
    ShieldCheck,
    LoaderCircle,
    AlertCircle,
    CheckCircle2,
    LogIn,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'
import { useAuthModal } from '../../contexts/AuthModalContext'
import { organizationApi } from '../../api/organizationApi'

/**
 * 조직 초대 수락 페이지
 *
 * 이메일로 전달받은 초대 링크에서 토큰을 읽고
 * 로그인한 회원이 초대를 수락할 수 있도록 한다.
 */
export default function OrganizationInvitationAcceptPage() {

    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const { isAuthenticated, isLoading } = useAuth()
    const { openLogin } = useAuthModal()

    // 이메일 링크에서 초대 토큰 추출
    const invitationToken = searchParams.get('token') ?? ''

    // 처리 상태
    const [isAccepting, setIsAccepting] = useState(false)

    // 결과 메시지
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // =================================================
    // 초대 수락
    // =================================================

    const handleAccept = async () => {

        // 토큰 확인
        if (!invitationToken) {
            setError('초대 토큰이 존재하지 않습니다.')
            return
        }

        // 로그인 확인
        if (!isAuthenticated) {
            openLogin()
            return
        }

        if (isAccepting) return

        setError('')
        setSuccess('')
        setIsAccepting(true)

        try {

            // 초대 수락 API 호출
            const result = await organizationApi.acceptInvitation(
                invitationToken,
            )

            // 성공 메시지
            setSuccess(result.message)


            // 초대 수락 성공 후 USER 조직 페이지로 이동
            navigate(`/organization/${result.organizationId}`, {
                replace: true,
            })


        } catch (err) {

            // 서버 응답에 따른 오류 메시지 처리
            if (axios.isAxiosError(err)) {

                const status = err.response?.status

                if (status === 401) {
                    setError('로그인이 필요합니다.')
                } else if (status === 403) {
                    setError(
                        '초대받은 이메일과 현재 로그인한 계정의 이메일이 일치하지 않습니다.',
                    )
                } else if (status === 404) {
                    setError(
                        '유효하지 않은 초대 링크입니다.',
                    )
                } else if (status === 409) {
                    setError(
                        '이미 처리되었거나 해당 조직에 가입된 초대입니다.',
                    )
                } else if (status === 410) {
                    setError(
                        '초대 링크의 유효기간이 만료되었습니다.',
                    )
                } else {
                    setError(
                        '초대 수락 중 오류가 발생했습니다. 다시 시도해 주세요.',
                    )
                }

            } else {

                setError(
                    '초대 수락 중 오류가 발생했습니다.',
                )
            }

        } finally {

            setIsAccepting(false)

        }
    }


    // =================================================
    // 화면
    // =================================================

    return (
        <div className="flex min-h-[650px] items-center justify-center bg-slate-50 px-5 py-16">

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

                {/* 상단 아이콘 */}
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Mail size={30} />
                </div>

                {/* 제목 */}
                <div className="mt-6 text-center">

                    <h1 className="text-2xl font-bold text-slate-900">
                        조직 초대
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                        doc_easy 조직으로 초대되었습니다.
                        <br />
                        아래 버튼을 눌러 조직 가입을 진행해 주세요.
                    </p>

                </div>

                {/* 보안 안내 */}
                <div className="mt-7 flex gap-3 rounded-xl bg-slate-50 p-4">

                    <ShieldCheck
                        size={21}
                        className="mt-0.5 shrink-0 text-blue-600"
                    />

                    <p className="text-xs leading-5 text-slate-600">
                        초대를 받은 이메일 주소와 동일한 계정으로
                        로그인해야 조직에 가입할 수 있습니다.
                    </p>

                </div>

                {/* 토큰 오류 */}
                {!invitationToken && (
                    <div className="mt-5 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">

                        <AlertCircle
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <p>
                            초대 토큰이 존재하지 않습니다.
                            이메일 링크를 다시 확인해 주세요.
                        </p>

                    </div>
                )}

                {/* 오류 메시지 */}
                {error && (
                    <div className="mt-5 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">

                        <AlertCircle
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <p>{error}</p>

                    </div>
                )}

                {/* 성공 메시지 */}
                {success && (
                    <div className="mt-5 flex items-start gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">

                        <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <p>{success}</p>

                    </div>
                )}

                {/* 로그인 또는 수락 버튼 */}
                <div className="mt-7">

                    {!isAuthenticated ? (

                        <button
                            type="button"
                            onClick={openLogin}
                            disabled={
                                isLoading || !invitationToken
                            }
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            {isLoading ? (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <LogIn size={18} />
                            )}

                            {isLoading
                                ? '로그인 상태 확인 중...'
                                : '로그인 후 초대 수락'}
                        </button>

                    ) : (

                        <button
                            type="button"
                            onClick={handleAccept}
                            disabled={
                                isAccepting ||
                                isLoading ||
                                !invitationToken
                            }
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            {isAccepting && (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            )}

                            {isAccepting
                                ? '조직 가입 처리 중...'
                                : '초대 수락하기'}
                        </button>

                    )}

                </div>

                {/* 하단 안내 */}
                <p className="mt-5 text-center text-xs text-slate-400">
                    초대 링크는 발송일로부터 7일간 유효합니다.
                </p>

            </div>

        </div>
    )
}
