
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

import {
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    LoaderCircle,
    AlertCircle,
    Pencil,
    Save,
    X,
    CheckCircle2,
    UserX,
    Lock,
    Eye,
    EyeOff,
    AlertTriangle,
    ChevronRight,
    Building2,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'
import { authApi } from '../../api/authApi'

import type { MemberResponse } from '../../types/auth'
import { organizationApi } from '../../api/organizationApi'
import type { Organization } from '../../api/organizationApi'
export default function MyPage() {

    const navigate = useNavigate()

    const {
        member,
        isLoading,
        isAuthenticated,
        withdraw,
    } = useAuth()

    const [profile, setProfile] =
        useState<MemberResponse | null>(null)

    // AuthContext에서 회원정보를 받아 마이페이지에 반영
    useEffect(() => {
        if (!member) {
            setProfile(null)
            return
        }

        setProfile(member)
        setForm({
            memberName: member.memberName ?? '',
            phone: member.phone ?? '',
        })
    }, [member])

    const [organizations, setOrganizations] =
        useState<Organization[]>([])

    const [isOrganizationLoading, setIsOrganizationLoading] =
        useState(false)

    const [organizationError, setOrganizationError] =
        useState('')

    const [form, setForm] = useState({
        memberName: '',
        phone: '',
    })

    const [isEditing, setIsEditing] = useState(false)
    const [isSaving, setIsSaving] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // 회원 탈퇴
    const [isWithdrawModalOpen, setIsWithdrawModalOpen] =
        useState(false)

    const [withdrawPassword, setWithdrawPassword] =
        useState('')

    const [showWithdrawPassword, setShowWithdrawPassword] =
        useState(false)

    const [withdrawAgreed, setWithdrawAgreed] =
        useState(false)

    const [withdrawError, setWithdrawError] =
        useState('')

    const [isWithdrawing, setIsWithdrawing] =
        useState(false)

    useEffect(() => {
        if (!member) {
            setOrganizations([])
            return
        }

        let mounted = true

        const fetchOrganizations = async () => {
            setIsOrganizationLoading(true)
            setOrganizationError('')

            try {
                const result =
                    await organizationApi.getMyOrganizations()

                if (mounted) {
                    setOrganizations(result)
                }
            } catch (error) {
                console.error('조직 목록 조회 실패:', error)

                if (mounted) {
                    setOrganizationError(
                        '워크스페이스를 불러오지 못했습니다.'
                    )
                }
            } finally {
                if (mounted) {
                    setIsOrganizationLoading(false)
                }
            }
        }

        fetchOrganizations()

        return () => {
            mounted = false
        }
    }, [member])

    // 회원정보 수정
    const handleEdit = () => {
        if (!profile) return

        setForm({
            memberName: profile.memberName ?? '',
            phone: profile.phone ?? '',
        })

        setError('')
        setSuccess('')
        setIsEditing(true)
    }

    // 회원정보 수정 취소
    const handleCancel = () => {
        if (!profile) return

        setForm({
            memberName: profile.memberName ?? '',
            phone: profile.phone ?? '',
        })

        setIsEditing(false)
        setError('')
        setSuccess('')
    }

    // 회원정보 저장
    const handleSave = async () => {

        if (!form.memberName.trim()) {
            setError('이름을 입력해 주세요.')
            return
        }

        if (form.memberName.trim().length > 50) {
            setError('이름은 50자 이하로 입력해 주세요.')
            return
        }

        if (form.phone.length > 30) {
            setError('전화번호를 확인해 주세요.')
            return
        }

        setIsSaving(true)
        setError('')
        setSuccess('')

        try {
            const response = await authApi.updateMe({
                memberName: form.memberName.trim(),
                phone: form.phone.trim(),
            })

            setProfile(response)

            setForm({
                memberName: response.memberName,
                phone: response.phone ?? '',
            })

            setIsEditing(false)
            setSuccess('회원정보가 수정되었습니다.')

        } catch (err: unknown) {
            console.error('회원정보 수정 실패:', err)

            setError(
                axios.isAxiosError(err)
                    ? err.response?.data?.detail ||
                    err.response?.data?.message ||
                    '회원정보 수정에 실패했습니다.'
                    : '회원정보 수정에 실패했습니다.'
            )
        } finally {
            setIsSaving(false)
        }
    }

    // 회원탈퇴 모달 열기
    const openWithdrawModal = () => {
        setWithdrawPassword('')
        setShowWithdrawPassword(false)
        setWithdrawAgreed(false)
        setWithdrawError('')
        setIsWithdrawModalOpen(true)
    }

    // 회원탈퇴 모달 닫기
    const closeWithdrawModal = () => {
        if (isWithdrawing) return

        setIsWithdrawModalOpen(false)
        setWithdrawPassword('')
        setWithdrawAgreed(false)
        setWithdrawError('')
    }

    // 회원탈퇴
    const handleWithdraw = async () => {

        if (!withdrawPassword) {
            setWithdrawError('현재 비밀번호를 입력해 주세요.')
            return
        }

        if (!withdrawAgreed) {
            setWithdrawError('탈퇴 안내사항에 동의해 주세요.')
            return
        }

        setIsWithdrawing(true)
        setWithdrawError('')

        try {
            await withdraw(withdrawPassword)

            setIsWithdrawModalOpen(false)

            alert('회원 탈퇴가 완료되었습니다.')

            navigate('/', { replace: true })

        } catch (err: unknown) {
            console.error('회원 탈퇴 실패:', err)

            setWithdrawError(
                axios.isAxiosError(err)
                    ? err.response?.data?.detail ||
                    err.response?.data?.message ||
                    '회원 탈퇴에 실패했습니다.'
                    : '회원 탈퇴에 실패했습니다.'
            )
        } finally {
            setIsWithdrawing(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <LoaderCircle
                    className="animate-spin text-blue-600"
                    size={32}
                />
            </div>
        )
    }

    if (!isAuthenticated || !profile) {
        return (
            <div className="mx-auto max-w-3xl py-20 text-center">
                <AlertCircle
                    className="mx-auto mb-4 text-red-500"
                    size={40}
                />

                <p className="text-slate-600">
                    회원정보를 불러오지 못했습니다.
                    다시 로그인해 주세요.
                </p>
            </div>
        )
    }

    return (
        <>
            <div className="mx-auto max-w-4xl px-6 py-12">

                {/* 페이지 제목 */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">
                        마이페이지
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        회원정보와 계정 설정을 관리할 수 있습니다.
                    </p>
                </div>

                {/* 프로필 */}
                <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

                    <div className="flex items-center gap-5">

                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <UserRound size={32} />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                {profile.memberName}님
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                {profile.email}
                            </p>

                            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                <ShieldCheck size={14} />
                                정상 회원
                            </span>
                        </div>

                    </div>
                </section>

                {/* 워크스페이스 */}
                <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-slate-900">
                            워크스페이스
                        </h2>
                    </div>

                    {isOrganizationLoading ? (
                        <div className="flex justify-center py-8">
                            <LoaderCircle
                                className="animate-spin text-blue-600"
                                size={28}
                            />
                        </div>
                    ) : organizationError ? (
                        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                            {organizationError}
                        </div>
                    ) : organizations.length === 0 ? (
                        <div className="rounded-xl bg-slate-50 py-8 text-center">
                            <Building2
                                size={32}
                                className="mx-auto mb-3 text-slate-400"
                            />

                            <p className="font-medium text-slate-700">
                                참여 중인 워크스페이스가 없습니다.
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                워크스페이스를 생성하거나 초대받으면 여기에 표시됩니다.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {organizations.map(organization => (
                                <button
                                    key={organization.organizationId}
                                    type="button"
                                    onClick={() => {
                                        // 워크스페이스별 권한에 따라 전용 페이지로 이동
                                        const path =
                                            organization.role === 'OWNER'
                                                ? '/owner'
                                                : '/organization'

                                        navigate(
                                            `${path}/${organization.organizationId}`
                                        )
                                    }}
                                    className="group flex w-full items-center justify-between rounded-xl border border-slate-200 p-5 text-left transition hover:border-blue-300 hover:bg-blue-50/30"
                                >
                                    <div className="flex items-center gap-4">

                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                            <Building2 size={24} />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                {organization.organizationName}
                                            </h3>

                                            <p className="mt-1 text-sm text-slate-500">
                                                {' · '}
                                                {organization.role}
                                                {' · '}
                                                회원 {organization.memberCount}명
                                            </p>
                                        </div>

                                    </div>

                                    <ChevronRight
                                        size={22}
                                        className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                                    />
                                </button>
                            ))}
                        </div>
                    )}

                </section>

                {/* 회원정보 */}
                <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

                    <div className="mb-6 flex items-center justify-between">

                        <h2 className="text-lg font-bold text-slate-900">
                            회원정보
                        </h2>

                        {!isEditing && (
                            <button
                                type="button"
                                onClick={handleEdit}
                                className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                            >
                                <Pencil size={15} />
                                수정하기
                            </button>
                        )}

                    </div>

                    {success && (
                        <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                            <CheckCircle2 size={17} />
                            {success}
                        </div>
                    )}

                    {error && (
                        <div className="mb-5 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            <AlertCircle size={17} />
                            {error}
                        </div>
                    )}

                    <div className="divide-y divide-slate-100">

                        {/* 이메일 */}
                        <div className="flex items-center gap-4 py-5">
                            <Mail className="text-slate-400" size={21} />

                            <div className="flex-1">
                                <p className="text-xs text-slate-400">
                                    이메일
                                </p>

                                <p className="mt-1 font-medium text-slate-800">
                                    {profile.email}
                                </p>
                            </div>

                            <span className="text-xs text-slate-400">
                                변경 불가
                            </span>
                        </div>

                        {/* 이름 */}
                        <div className="flex items-center gap-4 py-5">
                            <UserRound className="text-slate-400" size={21} />

                            <div className="flex-1">
                                <p className="mb-2 text-xs text-slate-400">
                                    이름
                                </p>

                                {isEditing ? (
                                    <input
                                        type="text"
                                        maxLength={50}
                                        value={form.memberName}
                                        onChange={e => setForm(prev => ({
                                            ...prev,
                                            memberName: e.target.value,
                                        }))}
                                        className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                ) : (
                                    <p className="font-medium text-slate-800">
                                        {profile.memberName}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* 전화번호 */}
                        <div className="flex items-center gap-4 py-5">
                            <Phone className="text-slate-400" size={21} />

                            <div className="flex-1">
                                <p className="mb-2 text-xs text-slate-400">
                                    휴대전화 번호
                                </p>

                                {isEditing ? (
                                    <input
                                        type="tel"
                                        maxLength={30}
                                        value={form.phone}
                                        onChange={e => setForm(prev => ({
                                            ...prev,
                                            phone: e.target.value,
                                        }))}
                                        className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                ) : (
                                    <p className="font-medium text-slate-800">
                                        {profile.phone || '등록된 번호가 없습니다.'}
                                    </p>
                                )}
                            </div>
                        </div>

                    </div>

                    {isEditing && (
                        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-6">

                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={isSaving}
                                className="flex items-center gap-2 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <X size={16} />
                                취소
                            </button>

                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300"
                            >
                                {isSaving ? (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Save size={16} />
                                )}

                                {isSaving ? '저장 중...' : '저장하기'}
                            </button>

                        </div>
                    )}

                </section>

                {/* 회원탈퇴 */}
                <section className="mt-8 rounded-2xl border border-red-100 bg-white p-6">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                회원 탈퇴
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                doco 계정 이용을 종료합니다.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openWithdrawModal}
                            className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                        >
                            <UserX size={17} />
                            회원 탈퇴
                        </button>

                    </div>

                </section>

            </div>

            {/* 회원탈퇴 모달 */}
            {isWithdrawModalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6"
                    onMouseDown={e => {
                        if (
                            e.target === e.currentTarget &&
                            !isWithdrawing
                        ) {
                            closeWithdrawModal()
                        }
                    }}
                >

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="withdraw-title"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                    >

                        <div className="mb-5 flex items-start justify-between">

                            <div>
                                <h2
                                    id="withdraw-title"
                                    className="text-2xl font-bold text-slate-900"
                                >
                                    회원 탈퇴
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    doco 서비스를 탈퇴하시겠습니까?
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeWithdrawModal}
                                disabled={isWithdrawing}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                                aria-label="모달 닫기"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <div className="mb-6 rounded-xl border border-red-100 bg-red-50 p-4">

                            <div className="mb-3 flex items-center gap-2 text-red-600">
                                <AlertTriangle size={19} />
                                <span className="font-semibold">
                                    탈퇴 주의사항
                                </span>
                            </div>

                            <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
                                <li>• 탈퇴 즉시 로그아웃됩니다.</li>
                                <li>• 기존 로그인 토큰은 사용할 수 없습니다.</li>
                                <li className="font-semibold text-red-600">
                                    • 저장된 개인 양식은 탈퇴 후 삭제 처리됩니다.
                                </li>
                                <li>• 탈퇴 후 계정 복구가 제한될 수 있습니다.</li>
                            </ul>

                        </div>

                        <div className="mb-5">

                            <label
                                htmlFor="withdraw-password"
                                className="mb-2 block text-sm font-semibold text-slate-800"
                            >
                                현재 비밀번호
                            </label>

                            <div className="relative">

                                <Lock
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="withdraw-password"
                                    type={showWithdrawPassword ? 'text' : 'password'}
                                    value={withdrawPassword}
                                    onChange={e => {
                                        setWithdrawPassword(e.target.value)
                                        setWithdrawError('')
                                    }}
                                    onKeyDown={e => {
                                        if (
                                            e.key === 'Enter' &&
                                            withdrawAgreed &&
                                            !isWithdrawing
                                        ) {
                                            handleWithdraw()
                                        }
                                    }}
                                    maxLength={50}
                                    autoComplete="current-password"
                                    placeholder="현재 비밀번호를 입력해 주세요."
                                    disabled={isWithdrawing}
                                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowWithdrawPassword(prev => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    aria-label={showWithdrawPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
                                >
                                    {showWithdrawPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>

                            </div>

                        </div>

                        <label className="mb-5 flex cursor-pointer items-start gap-3">

                            <input
                                type="checkbox"
                                checked={withdrawAgreed}
                                onChange={e => {
                                    setWithdrawAgreed(e.target.checked)
                                    setWithdrawError('')
                                }}
                                disabled={isWithdrawing}
                                className="mt-0.5 h-4 w-4 accent-red-600"
                            />

                            <span className="text-sm leading-relaxed text-slate-600">
                                탈퇴 후 계정 이용이 종료되는 것에 동의합니다.
                            </span>

                        </label>

                        {withdrawError && (
                            <div className="mb-5 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                                <span>{withdrawError}</span>
                            </div>
                        )}

                        <div className="flex gap-3">

                            <button
                                type="button"
                                onClick={closeWithdrawModal}
                                disabled={isWithdrawing}
                                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                취소
                            </button>

                            <button
                                type="button"
                                onClick={handleWithdraw}
                                disabled={
                                    isWithdrawing ||
                                    !withdrawPassword ||
                                    !withdrawAgreed
                                }
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
                            >
                                {isWithdrawing && (
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                )}

                                {isWithdrawing
                                    ? '탈퇴 처리 중...'
                                    : '탈퇴하기'}
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </>
    )
}
