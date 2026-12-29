
import { useCallback, useEffect, useState } from 'react'

import {
    Building2,
    UserRound,
    CheckSquare,
    Search,
    FileText,
    RefreshCw,
    Check,
    X,
    Clock,
    LoaderCircle,
} from 'lucide-react'

import {
    adminOwnerApplicationApi,
} from '../../api/adminOwnerApplicationApi'

import type {
    OwnerApplication,
    OwnerApplicationDetail,
} from '../../api/adminOwnerApplicationApi'

export default function AdminOwnerApplicationPage() {

    const [applications, setApplications] =
        useState<OwnerApplication[]>([])

    const [selectedIds, setSelectedIds] =
        useState<number[]>([])

    const [selectedId, setSelectedId] =
        useState<number | null>(null)

    const [selectedApplication, setSelectedApplication] =
        useState<OwnerApplicationDetail | null>(null)

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')

    const [loading, setLoading] = useState(true)
    const [detailLoading, setDetailLoading] = useState(false)
    const [processing, setProcessing] = useState(false)
    const [error, setError] = useState('')

    // 신청 목록 조회
    const loadApplications = useCallback(async () => {

        setLoading(true)
        setError('')

        try {

            const data =
                await adminOwnerApplicationApi.getList()

            setApplications(data)

            setSelectedIds(prev =>
                prev.filter(id =>
                    data.some(item =>
                        item.applicationId === id &&
                        item.status === 'PENDING'
                    )
                )
            )

            setSelectedId(prev => {
                if (prev === null) return null

                return data.some(item =>
                    item.applicationId === prev
                ) ? prev : null
            })

        } catch (err) {

            console.error(err)
            setError('OWNER 신청 목록을 불러오지 못했습니다.')

        } finally {

            setLoading(false)
        }

    }, [])

    // 신청 상세 조회
    const loadDetail = async (applicationId: number) => {

        setSelectedId(applicationId)
        setSelectedApplication(null)
        setDetailLoading(true)

        try {

            const data =
                await adminOwnerApplicationApi.getDetail(applicationId)

            setSelectedApplication(data)

        } catch (err) {

            console.error(err)
            alert('신청 상세정보를 불러오지 못했습니다.')

        } finally {

            setDetailLoading(false)
        }
    }

    useEffect(() => {
        void loadApplications()
    }, [loadApplications])

    // 상태별 신청 수
    const pendingCount = applications.filter(
        item => item.status === 'PENDING'
    ).length

    const approvedCount = applications.filter(
        item => item.status === 'APPROVED'
    ).length

    const rejectedCount = applications.filter(
        item => item.status === 'REJECTED'
    ).length

    // 검색 및 상태 필터
    const filteredApplications = applications.filter(item => {

        const keyword = search.trim().toLowerCase()

        const matchesSearch =
            item.organizationName.toLowerCase().includes(keyword) ||
            item.email.toLowerCase().includes(keyword) ||
            item.memberName.toLowerCase().includes(keyword)

        const matchesStatus =
            statusFilter === 'ALL' ||
            item.status === statusFilter

        return matchesSearch && matchesStatus
    })

    // 전체 선택 여부
    const visiblePendingIds = filteredApplications
        .filter(item => item.status === 'PENDING')
        .map(item => item.applicationId)

    const allSelected =
        visiblePendingIds.length > 0 &&
        visiblePendingIds.every(id => selectedIds.includes(id))

    // 전체 선택
    const toggleAll = () => {

        if (allSelected) {

            setSelectedIds(prev =>
                prev.filter(id => !visiblePendingIds.includes(id))
            )

        } else {

            setSelectedIds(prev =>
                Array.from(new Set([
                    ...prev,
                    ...visiblePendingIds,
                ]))
            )
        }
    }

    // 개별 선택
    const toggleItem = (id: number) => {

        setSelectedIds(prev =>
            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]
        )
    }

    // 승인 후 화면 갱신
    const refreshAfterAction = async () => {

        setSelectedIds([])
        setSelectedApplication(null)
        setSelectedId(null)

        await loadApplications()
    }

    // 개별 승인
    const handleApprove = async (applicationId: number) => {

        if (!window.confirm('해당 OWNER 신청을 승인하시겠습니까?')) {
            return
        }

        setProcessing(true)

        try {

            await adminOwnerApplicationApi.approve(applicationId)

            alert('OWNER 신청이 승인되었습니다.')

            await refreshAfterAction()

        } catch (err: any) {

            console.error(err)

            alert(
                err.response?.data?.message ||
                '승인 처리에 실패했습니다.'
            )

        } finally {

            setProcessing(false)
        }
    }

    // 개별 반려
    const handleReject = async (applicationId: number) => {

        const rejectionReason = window.prompt(
            '반려 사유를 입력해 주세요.'
        )

        if (rejectionReason === null) return

        if (!rejectionReason.trim()) {
            alert('반려 사유를 입력해 주세요.')
            return
        }

        setProcessing(true)

        try {

            await adminOwnerApplicationApi.reject(
                applicationId,
                rejectionReason.trim(),
            )

            alert('OWNER 신청이 반려되었습니다.')

            await refreshAfterAction()

        } catch (err: any) {

            console.error(err)

            alert(
                err.response?.data?.message ||
                '반려 처리에 실패했습니다.'
            )

        } finally {

            setProcessing(false)
        }
    }

    // 일괄 승인
    const handleBulkApprove = async () => {

        if (selectedIds.length === 0) {
            alert('승인할 신청을 선택해 주세요.')
            return
        }

        const confirmed = window.confirm(
            `선택한 ${selectedIds.length}건의 신청을 모두 승인하시겠습니까?`
        )

        if (!confirmed) return

        setProcessing(true)

        try {

            const result =
                await adminOwnerApplicationApi.bulkApprove(selectedIds)

            alert(
                `${result.approvedCount}건의 신청이 승인되었습니다.`
            )

            await refreshAfterAction()

        } catch (err: any) {

            console.error(err)

            alert(
                err.response?.data?.message ||
                '일괄 승인에 실패했습니다. 전체 신청 상태를 확인해 주세요.'
            )

        } finally {

            setProcessing(false)
        }
    }

    const getStatusLabel = (status: string) => {

        switch (status) {
            case 'PENDING':
                return '승인 대기'

            case 'APPROVED':
                return '승인 완료'

            case 'REJECTED':
                return '반려'

            default:
                return status
        }
    }

    const getStatusClass = (status: string) => {

        switch (status) {
            case 'PENDING':
                return 'bg-amber-50 text-amber-700'

            case 'APPROVED':
                return 'bg-green-50 text-green-700'

            case 'REJECTED':
                return 'bg-red-50 text-red-700'

            default:
                return 'bg-slate-100 text-slate-600'
        }
    }

    const formatDate = (date: string | null) => {

        if (!date) return '-'

        return new Date(date).toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    return (
        <div className="mx-auto max-w-[1600px] space-y-6">

            {/* 제목 */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        OWNER 신청 관리
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        OWNER 신청 내역을 확인하고 승인 및 반려를 관리합니다.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void loadApplications()}
                    disabled={loading || processing}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'animate-spin' : ''}
                    />
                    새로고침
                </button>

            </div>

            {/* 통계 */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            전체 신청
                        </p>
                        <FileText className="text-blue-500" size={22} />
                    </div>

                    <p className="mt-3 text-3xl font-bold">
                        {loading ? '-' : applications.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            승인 대기
                        </p>
                        <Clock className="text-amber-500" size={22} />
                    </div>

                    <p className="mt-3 text-3xl font-bold text-amber-600">
                        {loading ? '-' : pendingCount}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            승인 완료
                        </p>
                        <Check className="text-green-500" size={22} />
                    </div>

                    <p className="mt-3 text-3xl font-bold text-green-600">
                        {loading ? '-' : approvedCount}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                        반려 {rejectedCount}건
                    </p>
                </div>

            </div>

            {/* 메인 3열 */}
            <div className="grid min-h-[650px] grid-cols-1 gap-5 xl:grid-cols-[310px_minmax(320px,1fr)_minmax(350px,1.1fr)]">

                {/* 신청 목록 */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                    <div className="border-b border-slate-200 p-4">

                        <h2 className="font-bold text-slate-900">
                            신청 목록
                        </h2>

                        {/* 검색 */}
                        <div className="relative mt-4">

                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={search}
                                onChange={event => setSearch(event.target.value)}
                                placeholder="조직명, 이메일, 신청자 검색"
                                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
                            />

                        </div>

                        {/* 상태 필터 */}
                        <select
                            value={statusFilter}
                            onChange={event => setStatusFilter(event.target.value)}
                            className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        >
                            <option value="ALL">전체 신청</option>
                            <option value="PENDING">승인 대기</option>
                            <option value="APPROVED">승인 완료</option>
                            <option value="REJECTED">반려</option>
                        </select>

                        {/* 전체 선택 */}
                        <div className="mt-4 flex items-center justify-between">

                            <label className="flex items-center gap-2 text-xs text-slate-600">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={toggleAll}
                                    disabled={visiblePendingIds.length === 0}
                                    className="h-4 w-4 accent-blue-600"
                                />
                                승인 대기 전체 선택
                            </label>

                            <span className="text-xs text-slate-400">
                                {selectedIds.length}건 선택
                            </span>

                        </div>

                    </div>

                    {/* 목록 내용 */}
                    <div className="max-h-[490px] overflow-y-auto p-3">

                        {loading ? (

                            <div className="flex justify-center py-16">
                                <LoaderCircle
                                    size={26}
                                    className="animate-spin text-blue-500"
                                />
                            </div>

                        ) : error ? (

                            <div className="py-12 text-center">
                                <p className="text-sm text-red-500">
                                    {error}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => void loadApplications()}
                                    className="mt-3 text-sm font-semibold text-blue-600"
                                >
                                    다시 시도
                                </button>
                            </div>

                        ) : filteredApplications.length === 0 ? (

                            <div className="py-14 text-center">

                                <FileText
                                    size={34}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="mt-3 text-sm font-medium text-slate-500">
                                    신청 내역이 없습니다.
                                </p>

                            </div>

                        ) : (

                            <div className="space-y-2">

                                {filteredApplications.map(item => (

                                    <div
                                        key={item.applicationId}
                                        className={`rounded-lg border p-3 transition ${
                                            selectedId === item.applicationId
                                                ? 'border-blue-400 bg-blue-50'
                                                : 'border-slate-200 hover:border-slate-300'
                                        }`}
                                    >

                                        <div className="flex items-start gap-2">

                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(item.applicationId)}
                                                disabled={item.status !== 'PENDING'}
                                                onChange={() => toggleItem(item.applicationId)}
                                                className="mt-1 h-4 w-4 accent-blue-600"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => void loadDetail(item.applicationId)}
                                                className="min-w-0 flex-1 text-left"
                                            >

                                                <p className="truncate text-sm font-semibold text-slate-900">
                                                    {item.organizationName}
                                                </p>

                                                <p className="mt-1 truncate text-xs text-slate-500">
                                                    {item.memberName} · {item.email}
                                                </p>

                                                <div className="mt-2 flex items-center justify-between gap-2">

                                                    <span className="text-xs text-slate-400">
                                                        {item.organizationType === 'COMPANY'
                                                            ? '기업'
                                                            : '개인'}
                                                    </span>

                                                    <span className={`rounded-full px-2 py-1 text-xs ${getStatusClass(item.status)}`}>
                                                        {getStatusLabel(item.status)}
                                                    </span>

                                                </div>

                                            </button>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        )}

                    </div>

                    {/* 일괄 승인 */}
                    <div className="border-t border-slate-200 p-3">

                        <button
                            type="button"
                            disabled={
                                selectedIds.length === 0 ||
                                processing ||
                                loading
                            }
                            onClick={() => void handleBulkApprove()}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                            {processing ? (
                                <LoaderCircle size={17} className="animate-spin" />
                            ) : (
                                <CheckSquare size={17} />
                            )}

                            선택 항목 일괄 승인
                        </button>

                    </div>

                </section>

                {/* 가운데 신청 요약 */}
                <section className="rounded-xl border border-slate-200 bg-white">

                    <div className="border-b border-slate-200 p-5">

                        <h2 className="font-bold text-slate-900">
                            신청 정보
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            신청자의 기본 정보를 확인합니다.
                        </p>

                    </div>

                    {detailLoading ? (

                        <div className="flex min-h-[450px] items-center justify-center">
                            <LoaderCircle
                                size={28}
                                className="animate-spin text-blue-500"
                            />
                        </div>

                    ) : selectedApplication ? (

                        <div className="space-y-6 p-5">

                            <div className="flex items-center gap-3">

                                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                    {selectedApplication.organizationType === 'COMPANY'
                                        ? <Building2 size={25} />
                                        : <UserRound size={25} />}
                                </div>

                                <div className="min-w-0">
                                    <h3 className="truncate font-bold text-slate-900">
                                        {selectedApplication.organizationName}
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {selectedApplication.organizationType === 'COMPANY'
                                            ? '기업 OWNER 신청'
                                            : '개인 OWNER 신청'}
                                    </p>
                                </div>

                            </div>

                            <div className="space-y-4">

                                <div>
                                    <p className="text-xs text-slate-400">
                                        신청자
                                    </p>
                                    <p className="mt-1 text-sm font-medium">
                                        {selectedApplication.memberName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        이메일
                                    </p>
                                    <p className="mt-1 break-all text-sm font-medium">
                                        {selectedApplication.email}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        사업자등록번호
                                    </p>
                                    <p className="mt-1 text-sm font-medium">
                                        {selectedApplication.businessNumber || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        대표자명
                                    </p>
                                    <p className="mt-1 text-sm font-medium">
                                        {selectedApplication.representativeName || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        연락처 이메일
                                    </p>
                                    <p className="mt-1 break-all text-sm font-medium">
                                        {selectedApplication.contactEmail || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        신청일
                                    </p>
                                    <p className="mt-1 text-sm font-medium">
                                        {formatDate(selectedApplication.appliedAt)}
                                    </p>
                                </div>

                            </div>

                        </div>

                    ) : (

                        <div className="flex min-h-[450px] flex-col items-center justify-center p-6 text-center">

                            <FileText
                                size={42}
                                className="text-slate-300"
                            />

                            <p className="mt-4 font-semibold text-slate-600">
                                신청을 선택해 주세요.
                            </p>

                            <p className="mt-2 text-sm text-slate-400">
                                왼쪽 신청 목록에서 항목을 선택하면
                                <br />
                                신청자 정보를 확인할 수 있습니다.
                            </p>

                        </div>

                    )}

                </section>

                {/* 오른쪽 상세 및 처리 */}
                <section className="rounded-xl border border-slate-200 bg-white">

                    <div className="border-b border-slate-200 p-5">

                        <h2 className="font-bold text-slate-900">
                            상세 검토 및 처리
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            신청 사유와 심사 결과를 확인합니다.
                        </p>

                    </div>

                    {selectedApplication ? (

                        <div className="space-y-6 p-5">

                            <div>
                                <p className="mb-2 text-xs font-semibold text-slate-500">
                                    신청 사유
                                </p>

                                <div className="min-h-36 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                                    {selectedApplication.applicationReason || '작성된 신청 사유가 없습니다.'}
                                </div>
                            </div>

                            <div>
                                <p className="mb-2 text-xs font-semibold text-slate-500">
                                    현재 신청 상태
                                </p>

                                <span className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${getStatusClass(selectedApplication.status)}`}>
                                    {getStatusLabel(selectedApplication.status)}
                                </span>
                            </div>

                            {selectedApplication.status === 'REJECTED' && (
                                <div>
                                    <p className="mb-2 text-xs font-semibold text-slate-500">
                                        반려 사유
                                    </p>

                                    <div className="whitespace-pre-wrap rounded-xl bg-red-50 p-4 text-sm text-red-700">
                                        {selectedApplication.rejectionReason || '-'}
                                    </div>
                                </div>
                            )}

                            {selectedApplication.reviewedAt && (
                                <div>
                                    <p className="text-xs text-slate-400">
                                        심사 완료일
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {formatDate(selectedApplication.reviewedAt)}
                                    </p>
                                </div>
                            )}

                            {selectedApplication.status === 'PENDING' && (

                                <div className="flex flex-col gap-3 border-t border-slate-200 pt-5">

                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => void handleApprove(selectedApplication.applicationId)}
                                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        <Check size={17} />
                                        신청 승인
                                    </button>

                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => void handleReject(selectedApplication.applicationId)}
                                        className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                    >
                                        <X size={17} />
                                        신청 반려
                                    </button>

                                </div>

                            )}

                        </div>

                    ) : (

                        <div className="flex min-h-[450px] flex-col items-center justify-center p-6 text-center">

                            <FileText
                                size={42}
                                className="text-slate-300"
                            />

                            <p className="mt-4 font-semibold text-slate-600">
                                검토할 신청이 없습니다.
                            </p>

                            <p className="mt-2 text-sm text-slate-400">
                                신청을 선택하면 상세 검토와
                                <br />
                                승인 및 반려 처리를 할 수 있습니다.
                            </p>

                        </div>

                    )}

                </section>

            </div>

        </div>
    )
}
