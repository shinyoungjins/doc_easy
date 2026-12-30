
import { useCallback, useEffect, useState } from 'react'

import axios from 'axios'

import {
    Mail,
    Send,
    RefreshCw,
    LoaderCircle,
    AlertCircle,
    CheckCircle2,
    Clock,
    XCircle,
    Ban,
    Trash2,
} from 'lucide-react'

import { organizationApi } from '../../api/organizationApi'

import type {
    OrganizationInvitation,
} from '../../api/organizationApi'


// =====================================================
// 날짜 표시
// =====================================================

function formatDate(value: string | null) {

    if (!value) return '-'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '-'

    return new Intl.DateTimeFormat('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date)
}


// =====================================================
// 초대 상태 표시
// =====================================================

function getInvitationStatus(status: string) {

    const statuses: Record<string, {
        label: string
        className: string
        icon: typeof Clock
    }> = {

        PENDING: {
            label: '대기 중',
            className: 'bg-amber-50 text-amber-700',
            icon: Clock,
        },

        ACCEPTED: {
            label: '수락 완료',
            className: 'bg-green-50 text-green-700',
            icon: CheckCircle2,
        },

        EXPIRED: {
            label: '만료',
            className: 'bg-slate-100 text-slate-500',
            icon: XCircle,
        },

        CANCELLED: {
            label: '취소됨',
            className: 'bg-red-50 text-red-600',
            icon: Ban,
        },
    }

    return statuses[status] ?? {
        label: status,
        className: 'bg-slate-100 text-slate-500',
        icon: Clock,
    }
}


// =====================================================
// 이메일 유효성 검사
// =====================================================

function isValidEmail(email: string) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}


// =====================================================
// 초대 관리 컴포넌트
// =====================================================

interface OrganizationInvitationManagementProps {
    organizationId: number
}

export default function OrganizationInvitationManagement({
                                                             organizationId,
                                                         }: OrganizationInvitationManagementProps) {

    // 초대 목록
    const [invitations, setInvitations] =
        useState<OrganizationInvitation[]>([])

    // 입력 이메일
    const [email, setEmail] = useState('')

    // 처리 상태
    const [isLoading, setIsLoading] = useState(true)
    const [isSending, setIsSending] = useState(false)
    const [cancellingId, setCancellingId] =
        useState<number | null>(null)

    // 메시지
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')


    // =================================================
    // 초대 목록 조회
    // =================================================

    const fetchInvitations = useCallback(async () => {

        setIsLoading(true)
        setError('')

        try {

            const response =
                await organizationApi.getInvitations(
                    organizationId,
                )

            setInvitations(response)

        } catch (err) {

            console.error('초대 목록 조회 실패:', err)

            setError('초대 목록을 불러오지 못했습니다.')

        } finally {

            setIsLoading(false)

        }

    }, [organizationId])


    // 최초 진입 시 목록 조회
    useEffect(() => {

        fetchInvitations()

    }, [fetchInvitations])


    // =================================================
    // 초대 발송
    // =================================================

    const handleSendInvitation = async () => {

        const targetEmail = email.trim()

        setError('')
        setSuccess('')

        // 이메일 입력 확인
        if (!targetEmail) {
            setError('초대할 이메일을 입력해 주세요.')
            return
        }

        // 이메일 형식 확인
        if (!isValidEmail(targetEmail)) {
            setError('정상적인 이메일 형식이 아닙니다.')
            return
        }

        if (isSending) return

        setIsSending(true)

        try {

            await organizationApi.sendInvitation(
                organizationId,
                targetEmail,
            )

            setEmail('')

            setSuccess(
                `${targetEmail} 주소로 초대 이메일을 발송했습니다.`,
            )

            // 최신 초대 목록 조회
            await fetchInvitations()

        } catch (err) {

            console.error('조직 초대 발송 실패:', err)

            if (axios.isAxiosError(err)) {

                const status = err.response?.status

                if (status === 400) {
                    setError('초대 이메일 정보를 확인해 주세요.')
                } else if (status === 403) {
                    setError('초대를 발송할 권한이 없습니다.')
                } else if (status === 404) {
                    setError('조직 또는 회원 정보를 찾을 수 없습니다.')
                } else if (status === 409) {
                    setError('이미 가입되어 있거나 진행 중인 초대가 있습니다.')
                } else if (status === 429) {
                    setError('잠시 후 다시 시도해 주세요.')
                } else {
                    setError('초대 이메일 발송에 실패했습니다.')
                }

            } else {

                setError('초대 이메일 발송에 실패했습니다.')

            }

        } finally {

            setIsSending(false)

        }
    }


    // =================================================
    // 초대 취소
    // =================================================

    const handleCancelInvitation = async (
        invitation: OrganizationInvitation,
    ) => {

        const confirmed = window.confirm(
            `${invitation.email} 회원의 초대를 취소하시겠습니까?`,
        )

        if (!confirmed) return

        setCancellingId(invitation.invitationId)
        setError('')
        setSuccess('')

        try {

            await organizationApi.cancelInvitation(
                organizationId,
                invitation.invitationId,
            )

            setSuccess('초대가 취소되었습니다.')

            await fetchInvitations()

        } catch (err) {

            console.error('초대 취소 실패:', err)

            if (axios.isAxiosError(err)) {

                if (err.response?.status === 403) {
                    setError('초대를 취소할 권한이 없습니다.')
                } else if (err.response?.status === 404) {
                    setError('해당 초대를 찾을 수 없습니다.')
                } else if (err.response?.status === 409) {
                    setError('이미 처리된 초대는 취소할 수 없습니다.')
                } else {
                    setError('초대 취소에 실패했습니다.')
                }

            } else {

                setError('초대 취소에 실패했습니다.')

            }

        } finally {

            setCancellingId(null)

        }
    }


    // =================================================
    // 초대 상태별 건수
    // =================================================

    const pendingCount = invitations.filter(
        invitation => invitation.status === 'PENDING',
    ).length

    const acceptedCount = invitations.filter(
        invitation => invitation.status === 'ACCEPTED',
    ).length

    const expiredCount = invitations.filter(
        invitation => invitation.status === 'EXPIRED',
    ).length


    // =================================================
    // 화면
    // =================================================

    return (

        <div className="space-y-7">

            {/* 제목 */}
            <div>

                <h2 className="text-xl font-bold text-slate-900">
                    초대 관리
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    이메일로 회원을 초대하고 조직 가입 상태를 관리합니다.
                </p>

            </div>


            {/* 초대 현황 */}
            <div className="grid gap-4 sm:grid-cols-3">

                <InvitationStatCard
                    title="대기 중"
                    value={pendingCount}
                    icon={<Clock size={20} />}
                />

                <InvitationStatCard
                    title="수락 완료"
                    value={acceptedCount}
                    icon={<CheckCircle2 size={20} />}
                />

                <InvitationStatCard
                    title="만료"
                    value={expiredCount}
                    icon={<XCircle size={20} />}
                />

            </div>


            {/* 이메일 초대 발송 */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">

                <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Mail size={21} />
                    </div>

                    <div>

                        <h3 className="font-bold text-slate-900">
                            새 회원 초대
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            초대할 회원의 이메일 주소를 입력해 주세요.
                        </p>

                    </div>

                </div>


                <div className="mt-5 flex flex-col gap-3 sm:flex-row">

                    <input
                        type="email"
                        value={email}
                        onChange={event => {
                            setEmail(event.target.value)
                            setError('')
                            setSuccess('')
                        }}
                        onKeyDown={event => {
                            if (event.key === 'Enter') {
                                handleSendInvitation()
                            }
                        }}
                        placeholder="example@email.com"
                        maxLength={255}
                        disabled={isSending}
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 disabled:bg-slate-50"
                    />

                    <button
                        type="button"
                        onClick={handleSendInvitation}
                        disabled={isSending || !email.trim()}
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {isSending ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <Send size={17} />
                        )}

                        {isSending ? '발송 중...' : '초대 발송'}

                    </button>

                </div>


                {/* 성공 메시지 */}
                {success && (

                    <div className="mt-4 flex items-start gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">

                        <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <p>{success}</p>

                    </div>

                )}


                {/* 오류 메시지 */}
                {error && (

                    <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">

                        <AlertCircle
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <p>{error}</p>

                    </div>

                )}


                <p className="mt-4 text-xs text-slate-400">
                    초대 링크는 이메일로 발송되며 발송일로부터 7일간 유효합니다.
                </p>

            </section>


            {/* 초대 목록 */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">

                    <div>

                        <h3 className="font-bold text-slate-900">
                            초대 내역
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            총 {invitations.length}건의 초대 내역
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={fetchInvitations}
                        disabled={isLoading}
                        className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >

                        <RefreshCw
                            size={16}
                            className={isLoading ? 'animate-spin' : ''}
                        />

                        새로고침

                    </button>

                </div>


                {/* 목록 */}
                {isLoading ? (

                    <div className="flex justify-center p-14">

                        <LoaderCircle
                            size={30}
                            className="animate-spin text-blue-600"
                        />

                    </div>

                ) : invitations.length === 0 ? (

                    <div className="p-14 text-center">

                        <Mail
                            size={38}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-4 font-semibold text-slate-700">
                            초대 내역이 없습니다.
                        </p>

                        <p className="mt-2 text-sm text-slate-400">
                            이메일 주소를 입력하여 새로운 회원을 초대해 보세요.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[700px] text-left text-sm">

                            <thead className="bg-slate-50 text-slate-500">

                            <tr>

                                <th className="px-5 py-4 font-medium">
                                    이메일
                                </th>

                                <th className="px-5 py-4 font-medium">
                                    상태
                                </th>

                                <th className="px-5 py-4 font-medium">
                                    발송일
                                </th>

                                <th className="px-5 py-4 font-medium">
                                    만료일
                                </th>

                                <th className="px-5 py-4 text-right font-medium">
                                    관리
                                </th>

                            </tr>

                            </thead>


                            <tbody className="divide-y divide-slate-100">

                            {invitations.map(invitation => {

                                const status =
                                    getInvitationStatus(
                                        invitation.status,
                                    )

                                const StatusIcon = status.icon

                                return (

                                    <tr key={invitation.invitationId}>

                                        <td className="px-5 py-4 font-medium text-slate-800">
                                            {invitation.email}
                                        </td>

                                        <td className="px-5 py-4">

                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}>

                                                    <StatusIcon size={13} />

                                                    {status.label}

                                                </span>

                                        </td>

                                        <td className="px-5 py-4 text-slate-500">
                                            {formatDate(invitation.createdAt)}
                                        </td>

                                        <td className="px-5 py-4 text-slate-500">
                                            {formatDate(invitation.expiresAt)}
                                        </td>

                                        <td className="px-5 py-4 text-right">

                                            {invitation.status === 'PENDING' ? (

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCancelInvitation(invitation)
                                                    }
                                                    disabled={
                                                        cancellingId !== null
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                                >

                                                    {cancellingId === invitation.invitationId ? (

                                                        <LoaderCircle
                                                            size={14}
                                                            className="animate-spin"
                                                        />

                                                    ) : (

                                                        <Trash2 size={14} />

                                                    )}

                                                    초대 취소

                                                </button>

                                            ) : (

                                                <span className="text-xs text-slate-400">
                                                        -
                                                    </span>

                                            )}

                                        </td>

                                    </tr>

                                )

                            })}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

        </div>

    )
}


// =====================================================
// 초대 현황 카드
// =====================================================

function InvitationStatCard({
                                title,
                                value,
                                icon,
                            }: {
    title: string
    value: number
    icon: React.ReactNode
}) {

    return (

        <div className="rounded-xl border border-slate-200 bg-white p-5">

            <div className="flex items-center justify-between">

                <span className="text-sm text-slate-500">
                    {title}
                </span>

                <span className="text-slate-400">
                    {icon}
                </span>

            </div>

            <p className="mt-4 text-2xl font-bold text-slate-900">
                {value}건
            </p>

        </div>

    )
}
