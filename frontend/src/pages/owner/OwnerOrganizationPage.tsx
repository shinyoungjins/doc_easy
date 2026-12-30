import { useEffect, useMemo, useState } from 'react'
import {
    useNavigate,
    useParams,
    useSearchParams,
} from 'react-router-dom'

import {
    LayoutDashboard,
    Building2,
    Users,
    Mail,
    Files,
    ChevronRight,
    LoaderCircle,
    AlertCircle,
    ArrowLeft,
    History,
    Search,
    UserMinus,
    X,
    RefreshCw,
    ShieldCheck,
} from 'lucide-react'

import { organizationApi } from '../../api/organizationApi'

import type {
    Organization,
    OrganizationMember,
    OrganizationMemberHistory,
    OrganizationDetail,
    OrganizationUpdateRequest,
} from '../../api/organizationApi'

// 조직 초대 관리 컴포넌트
import OrganizationInvitationManagement
    from '../organization/OrganizationInvitationManagement'

// =====================================================
// 메뉴 및 하위 탭 타입
// =====================================================

type MenuKey =
    | 'dashboard'
    | 'info'
    | 'members'
    | 'invitations'
    | 'templates'

type MemberTab = 'list' | 'history'

// =====================================================
// 좌측 메뉴
// =====================================================

const menus = [
    {
        key: 'dashboard' as MenuKey,
        label: '조직 대시보드',
        icon: LayoutDashboard,
    },
    {
        key: 'info' as MenuKey,
        label: '조직 정보',
        icon: Building2,
    },
    {
        key: 'members' as MenuKey,
        label: '회원 관리',
        icon: Users,
    },
    {
        key: 'invitations' as MenuKey,
        label: '초대 관리',
        icon: Mail,
    },
    {
        key: 'templates' as MenuKey,
        label: '양식 관리',
        icon: Files,
    },
]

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
// 이력 유형 표시
// =====================================================

function getHistoryLabel(eventType: string) {
    const labels: Record<string, string> = {
        INVITED: '회원 초대',
        JOINED: '조직 가입',
        INVITATION_CANCELLED: '초대 취소',
        INVITATION_REJECTED: '초대 거절',
        REMOVED: '소속 해제',
        ROLE_CHANGED: '권한 변경',
    }

    return labels[eventType] ?? eventType
}

// =====================================================
// 회원 상태 표시
// =====================================================

function getMemberStatusLabel(status: string) {
    const labels: Record<string, string> = {
        ACTIVE: '정상',
        INACTIVE: '비활성',
        SUSPENDED: '정지',
        WITHDRAWN: '탈퇴',
    }

    return labels[status] ?? status
}

// =====================================================
// 메인 페이지
// =====================================================

export default function OwnerOrganizationPage() {

    const { organizationId } =
        useParams<{ organizationId: string }>()

    const navigate = useNavigate()

    const [searchParams, setSearchParams] = useSearchParams()

    // 조직 정보
    const [organization, setOrganization] =
        useState<Organization | null>(null)

    // 조직 상세 정보 및 수정 폼
    const [organizationDetail, setOrganizationDetail] =
        useState<OrganizationDetail | null>(null)
    const [organizationForm, setOrganizationForm] = useState<OrganizationUpdateRequest>({
        organizationName: '',
        businessNumber: '',
        representativeName: '',
        contactEmail: '',
    })
    const [isOrganizationLoading, setIsOrganizationLoading] = useState(false)
    const [isOrganizationSaving, setIsOrganizationSaving] = useState(false)
    const [organizationMessage, setOrganizationMessage] = useState('')
    const [organizationError, setOrganizationError] = useState('')

    // 현재 선택된 메뉴
    const menuParam = searchParams.get('tab')

    const activeMenu: MenuKey =
        menuParam === 'info' ||
        menuParam === 'members' ||
        menuParam === 'invitations' ||
        menuParam === 'templates'
            ? menuParam
            : 'dashboard'

    // 회원 관리 하위 탭
    const memberTabParam = searchParams.get('memberTab')

    const activeMemberTab: MemberTab =
        memberTabParam === 'history'
            ? 'history'
            : 'list'

    // 회원 목록
    const [members, setMembers] =
        useState<OrganizationMember[]>([])

    // 회원 이력
    const [histories, setHistories] =
        useState<OrganizationMemberHistory[]>([])

    // 검색어
    const [searchText, setSearchText] = useState('')

    // 로딩 및 오류
    const [isLoading, setIsLoading] = useState(true)
    const [isMembersLoading, setIsMembersLoading] = useState(false)
    const [isHistoryLoading, setIsHistoryLoading] = useState(false)

    const [error, setError] = useState('')
    const [actionError, setActionError] = useState('')

    // 소속 해제 대상
    const [selectedMember, setSelectedMember] =
        useState<OrganizationMember | null>(null)

    const [isRemoving, setIsRemoving] = useState(false)

    // =================================================
    // URL 메뉴 변경
    // 새로고침 시에도 현재 메뉴와 하위 탭을 복원한다.
    // =================================================

    const changeMenu = (menu: MenuKey) => {

        const nextParams = new URLSearchParams(searchParams)

        nextParams.set('tab', menu)

        if (menu === 'members') {
            nextParams.set('memberTab', activeMemberTab)
        } else {
            nextParams.delete('memberTab')
        }

        setSearchParams(nextParams)
    }

    const changeMemberTab = (tab: MemberTab) => {

        const nextParams = new URLSearchParams(searchParams)

        nextParams.set('tab', 'members')
        nextParams.set('memberTab', tab)

        setSearchParams(nextParams)
    }

    // =================================================
    // 조직 정보 조회
    // =================================================

    useEffect(() => {

        let mounted = true

        const fetchOrganization = async () => {

            if (!organizationId || !/^\d+$/.test(organizationId)) {
                setError('올바르지 않은 조직 주소입니다.')
                setIsLoading(false)
                return
            }

            try {

                const organizations =
                    await organizationApi.getMyOrganizations()

                if (!mounted) return

                const selectedOrganization = organizations.find(
                    item =>
                        item.organizationId === Number(organizationId),
                )

                if (!selectedOrganization) {
                    setError('접근할 수 없는 조직입니다.')
                    return
                }

                // USER는 OWNER 전용 페이지에 접근할 수 없다.
                // 조직 권한을 확인한 뒤 USER 전용 페이지로 이동한다.
                if (selectedOrganization.role !== 'OWNER') {
                    navigate(`/organization/${organizationId}`, {
                        replace: true,
                    })
                    return
                }

                setOrganization(selectedOrganization)

                setError('')

            } catch (error) {

                console.error('조직 정보 조회 실패:', error)

                if (mounted) {
                    setError('조직 정보를 불러오지 못했습니다.')
                }

            } finally {

                if (mounted) {
                    setIsLoading(false)
                }
            }
        }

        fetchOrganization()

        return () => {
            mounted = false
        }

    }, [organizationId, navigate])

    // =================================================
    // 조직 상세 정보 조회
    // 조직 정보 메뉴에 진입할 때 서버의 최신 정보를 불러온다.
    // =================================================

    useEffect(() => {
        if (activeMenu !== 'info' || !organizationId || !organization) return

        let mounted = true

        const fetchOrganizationDetail = async () => {
            setIsOrganizationLoading(true)
            setOrganizationError('')
            setOrganizationMessage('')

            try {
                const detail = await organizationApi.getOrganization(Number(organizationId))
                if (!mounted) return

                setOrganizationDetail(detail)
                setOrganizationForm({
                    organizationName: detail.organizationName ?? '',
                    businessNumber: detail.businessNumber ?? '',
                    representativeName: detail.representativeName ?? '',
                    contactEmail: detail.contactEmail ?? '',
                })
            } catch (error) {
                console.error('조직 상세 정보 조회 실패:', error)
                if (mounted) setOrganizationError('조직 정보를 불러오지 못했습니다.')
            } finally {
                if (mounted) setIsOrganizationLoading(false)
            }
        }

        fetchOrganizationDetail()

        return () => {
            mounted = false
        }
    }, [activeMenu, organizationId, organization?.organizationId])

    // =================================================
    // 조직 정보 입력값 변경
    // =================================================

    const handleOrganizationFormChange = (
        field: keyof OrganizationUpdateRequest,
        value: string,
    ) => {
        setOrganizationForm(previous => ({ ...previous, [field]: value }))
        setOrganizationMessage('')
        setOrganizationError('')
    }

    // =================================================
    // 조직 정보 저장
    // =================================================

    const handleOrganizationSave = async () => {
        if (!organizationId) return

        const request: OrganizationUpdateRequest = {
            organizationName: organizationForm.organizationName.trim(),
            businessNumber: organizationForm.businessNumber.trim(),
            representativeName: organizationForm.representativeName.trim(),
            contactEmail: organizationForm.contactEmail.trim(),
        }

        if (!request.organizationName) {
            setOrganizationError('조직명을 입력해 주세요.')
            return
        }

        if (request.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.contactEmail)) {
            setOrganizationError('올바른 연락처 이메일을 입력해 주세요.')
            return
        }

        setIsOrganizationSaving(true)
        setOrganizationError('')
        setOrganizationMessage('')

        try {
            await organizationApi.updateOrganization(Number(organizationId), request)
            const updatedDetail = await organizationApi.getOrganization(Number(organizationId))

            setOrganizationDetail(updatedDetail)
            setOrganizationForm({
                organizationName: updatedDetail.organizationName ?? '',
                businessNumber: updatedDetail.businessNumber ?? '',
                representativeName: updatedDetail.representativeName ?? '',
                contactEmail: updatedDetail.contactEmail ?? '',
            })
            setOrganization(previous => previous
                ? { ...previous, organizationName: updatedDetail.organizationName }
                : previous,
            )
            setOrganizationMessage('조직 정보가 저장되었습니다.')
        } catch (error) {
            console.error('조직 정보 수정 실패:', error)
            setOrganizationError('조직 정보 저장에 실패했습니다. 입력값과 수정 권한을 확인해 주세요.')
        } finally {
            setIsOrganizationSaving(false)
        }
    }

    // =================================================
    // 조직 회원 목록 조회
    // =================================================

    const fetchMembers = async () => {

        if (!organizationId) return

        setIsMembersLoading(true)
        setActionError('')

        try {

            const response = await organizationApi.getMembers(
                Number(organizationId),
            )

            setMembers(response)

        } catch (error) {

            console.error('회원 목록 조회 실패:', error)

            setActionError('회원 목록을 불러오지 못했습니다.')

        } finally {

            setIsMembersLoading(false)
        }
    }

    // =================================================
    // 조직 회원 이력 조회
    // =================================================

    const fetchHistory = async () => {

        if (!organizationId) return

        setIsHistoryLoading(true)
        setActionError('')

        try {

            const response = await organizationApi.getMemberHistory(
                Number(organizationId),
            )

            setHistories(response)

        } catch (error) {

            console.error('회원 이력 조회 실패:', error)

            setActionError('회원 이력을 불러오지 못했습니다.')

        } finally {

            setIsHistoryLoading(false)
        }
    }

    // 메뉴에 맞는 데이터 조회
    useEffect(() => {

        if (activeMenu !== 'members' || !organization) return

        if (activeMemberTab === 'list') {
            fetchMembers()
        } else {
            fetchHistory()
        }

    }, [activeMenu, activeMemberTab, organizationId, organization])

    // =================================================
    // 회원 검색
    // =================================================

    const filteredMembers = useMemo(() => {

        const keyword = searchText.trim().toLowerCase()

        if (!keyword) return members

        return members.filter(member =>
            member.memberName.toLowerCase().includes(keyword) ||
            member.email.toLowerCase().includes(keyword),
        )

    }, [members, searchText])

    // =================================================
    // 회원 소속 해제
    // =================================================

    const handleRemoveMember = async () => {

        if (!organizationId || !selectedMember) return

        setIsRemoving(true)
        setActionError('')

        try {

            await organizationApi.removeMember(
                Number(organizationId),
                selectedMember.memberId,
            )

            setSelectedMember(null)

            // 회원 목록과 조직 인원 수 갱신
            await fetchMembers()

            setOrganization(previous =>
                previous
                    ? {
                        ...previous,
                        memberCount: Math.max(
                            0,
                            previous.memberCount - 1,
                        ),
                    }
                    : previous,
            )

            // 이력 탭에서도 최신 내역을 조회할 수 있도록
            // 다음 탭 이동 시 서버에서 다시 불러온다.

        } catch (error) {

            console.error('회원 소속 해제 실패:', error)

            setActionError(
                '회원 소속 해제에 실패했습니다. 권한과 상태를 확인해 주세요.',
            )

        } finally {

            setIsRemoving(false)
        }
    }

    // =================================================
    // 로딩 화면
    // =================================================

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <LoaderCircle
                    size={32}
                    className="animate-spin text-blue-600"
                />
            </div>
        )
    }

    // =================================================
    // 오류 화면
    // =================================================

    if (error || !organization) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center px-6">

                <AlertCircle size={40} className="text-red-500" />

                <p className="mt-4 text-slate-700">
                    {error || '조직을 찾을 수 없습니다.'}
                </p>

                <button
                    onClick={() => navigate('/mypage')}
                    className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
                >
                    마이페이지로 이동
                </button>

            </div>
        )
    }

    // =================================================
    // 회원 관리 화면
    // =================================================

    const renderMembers = () => {

        return (
            <div className="space-y-6">

                {/* 회원 관리 제목 */}
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        회원 관리
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        조직에 소속된 회원과 회원 활동 이력을 관리합니다.
                    </p>
                </div>

                {/* 하위 탭 */}
                <div className="flex gap-6 border-b border-slate-200">

                    <button
                        onClick={() => changeMemberTab('list')}
                        className={`flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-semibold transition ${
                            activeMemberTab === 'list'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                    >
                        <Users size={17} />
                        회원 목록
                    </button>

                    <button
                        onClick={() => changeMemberTab('history')}
                        className={`flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-semibold transition ${
                            activeMemberTab === 'history'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                    >
                        <History size={17} />
                        회원 이력
                    </button>

                </div>

                {/* API 오류 */}
                {actionError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                        {actionError}
                    </div>
                )}

                {/* =====================================
                    회원 목록 탭
                ===================================== */}

                {activeMemberTab === 'list' && (

                    <div className="space-y-5">

                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                            <div>
                                <p className="text-sm text-slate-500">
                                    현재 소속 회원
                                </p>

                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {members.length}명
                                </p>
                            </div>

                            <div className="flex gap-2">

                                <div className="relative">
                                    <Search
                                        size={17}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        value={searchText}
                                        onChange={event =>
                                            setSearchText(event.target.value)
                                        }
                                        placeholder="이름 또는 이메일 검색"
                                        className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
                                    />
                                </div>

                                <button
                                    onClick={fetchMembers}
                                    disabled={isMembersLoading}
                                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    <RefreshCw
                                        size={16}
                                        className={isMembersLoading ? 'animate-spin' : ''}
                                    />
                                    새로고침
                                </button>

                            </div>

                        </div>

                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                            {isMembersLoading ? (

                                <div className="flex justify-center p-12">
                                    <LoaderCircle
                                        size={28}
                                        className="animate-spin text-blue-600"
                                    />
                                </div>

                            ) : filteredMembers.length === 0 ? (

                                <div className="p-12 text-center">

                                    <Users
                                        size={36}
                                        className="mx-auto text-slate-300"
                                    />

                                    <p className="mt-4 font-medium text-slate-700">
                                        {searchText
                                            ? '검색 결과가 없습니다.'
                                            : '소속된 회원이 없습니다.'}
                                    </p>

                                </div>

                            ) : (

                                <div className="overflow-x-auto">

                                    <table className="w-full min-w-[750px] text-left text-sm">

                                        <thead className="bg-slate-50 text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4 font-medium">
                                                회원
                                            </th>
                                            <th className="px-5 py-4 font-medium">
                                                이메일
                                            </th>
                                            <th className="px-5 py-4 font-medium">
                                                조직 권한
                                            </th>
                                            <th className="px-5 py-4 font-medium">
                                                계정 상태
                                            </th>
                                            <th className="px-5 py-4 font-medium">
                                                가입일
                                            </th>
                                            <th className="px-5 py-4 text-right font-medium">
                                                관리
                                            </th>
                                        </tr>
                                        </thead>

                                        <tbody className="divide-y divide-slate-100">

                                        {filteredMembers.map(member => (

                                            <tr key={member.memberId}>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">

                                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                                            <Users size={17} />
                                                        </div>

                                                        <span className="font-semibold text-slate-800">
                                                                {member.memberName}
                                                            </span>

                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {member.email}
                                                </td>

                                                <td className="px-5 py-4">

                                                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                            member.role === 'OWNER'
                                                                ? 'bg-blue-50 text-blue-700'
                                                                : 'bg-slate-100 text-slate-600'
                                                        }`}>
                                                            {member.role === 'OWNER'
                                                                ? '소유자'
                                                                : '일반 회원'}
                                                        </span>

                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {getMemberStatusLabel(member.memberStatus)}
                                                </td>

                                                <td className="px-5 py-4 text-slate-500">
                                                    {formatDate(member.joinedAt)}
                                                </td>

                                                <td className="px-5 py-4 text-right">

                                                    {member.role === 'USER' && (

                                                        <button
                                                            onClick={() => setSelectedMember(member)}
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                                                        >
                                                            <UserMinus size={15} />
                                                            소속 해제
                                                        </button>

                                                    )}

                                                    {member.role === 'OWNER' && (
                                                        <span className="text-xs text-slate-400">
                                                                관리 권한
                                                            </span>
                                                    )}

                                                </td>

                                            </tr>

                                        ))}

                                        </tbody>

                                    </table>

                                </div>

                            )}

                        </div>

                        <p className="text-xs text-slate-400">
                            소속 해제는 해당 조직에서만 적용되며 회원의 doc_easy 계정은 유지됩니다.
                        </p>

                    </div>

                )}

                {/* =====================================
                    회원 이력 탭
                ===================================== */}

                {activeMemberTab === 'history' && (

                    <div className="space-y-5">

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-sm text-slate-500">
                                    조직 회원 활동 기록
                                </p>

                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {histories.length}건
                                </p>
                            </div>

                            <button
                                onClick={fetchHistory}
                                disabled={isHistoryLoading}
                                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={16}
                                    className={isHistoryLoading ? 'animate-spin' : ''}
                                />
                                새로고침
                            </button>

                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white">

                            {isHistoryLoading ? (

                                <div className="flex justify-center p-12">
                                    <LoaderCircle
                                        size={28}
                                        className="animate-spin text-blue-600"
                                    />
                                </div>

                            ) : histories.length === 0 ? (

                                <div className="p-12 text-center">

                                    <History
                                        size={36}
                                        className="mx-auto text-slate-300"
                                    />

                                    <p className="mt-4 font-medium text-slate-700">
                                        등록된 회원 이력이 없습니다.
                                    </p>

                                    <p className="mt-2 text-sm text-slate-400">
                                        앞으로 발생하는 회원 활동이 이곳에 기록됩니다.
                                    </p>

                                </div>

                            ) : (

                                <div className="divide-y divide-slate-100">

                                    {histories.map(history => (

                                        <div
                                            key={history.historyId}
                                            className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                                        >

                                            <div className="flex items-start gap-3">

                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                                    <History size={18} />
                                                </div>

                                                <div>

                                                    <p className="font-semibold text-slate-800">
                                                        {getHistoryLabel(history.eventType)}
                                                    </p>

                                                    <p className="mt-1 text-sm text-slate-600">
                                                        대상: {history.targetMemberName || history.targetEmail || '회원 정보 없음'}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        처리자: {history.actorMemberName}
                                                    </p>

                                                    {history.description && (
                                                        <p className="mt-2 text-sm text-slate-500">
                                                            {history.description}
                                                        </p>
                                                    )}

                                                </div>

                                            </div>

                                            <div className="shrink-0 text-xs text-slate-400 sm:text-right">
                                                {formatDate(history.createdAt)}
                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>

                    </div>

                )}

            </div>
        )
    }

    // =================================================
    // 기존 메뉴 콘텐츠
    // =================================================

    const renderContent = () => {

        switch (activeMenu) {

            case 'dashboard':

                return (
                    <div className="space-y-6">

                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                조직 대시보드
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                조직의 주요 현황을 확인할 수 있습니다.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                            <DashboardCard
                                icon={<Building2 size={20} />}
                                title="조직 유형"
                                value={
                                    organization.organizationType === 'COMPANY'
                                        ? '기업'
                                        : '개인 조직'
                                }
                            />

                            <DashboardCard
                                icon={<Users size={20} />}
                                title="소속 회원"
                                value={`${organization.memberCount}명`}
                            />

                            <DashboardCard
                                icon={<ShieldCheck size={20} />}
                                title="내 권한"
                                value="OWNER"
                            />

                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-6">

                            <h3 className="font-bold text-slate-900">
                                조직 정보
                            </h3>

                            <p className="mt-3 text-sm text-slate-500">
                                조직명
                            </p>

                            <p className="mt-1 font-semibold text-slate-900">
                                {organization.organizationName}
                            </p>

                        </div>

                    </div>
                )

            case 'info':

                return (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">조직 정보</h2>
                            <p className="mt-2 text-sm text-slate-500">
                                조직의 기본 정보와 연락처를 확인하고 수정할 수 있습니다.
                            </p>
                        </div>

                        {isOrganizationLoading ? (
                            <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-12">
                                <LoaderCircle size={28} className="animate-spin text-blue-600" />
                            </div>
                        ) : (
                            <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
                                {organizationError && (
                                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                                        {organizationError}
                                    </div>
                                )}
                                {organizationMessage && (
                                    <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                                        {organizationMessage}
                                    </div>
                                )}

                                <div className="grid gap-5 md:grid-cols-2">
                                    <label className="block">
                                        <span className="mb-2 block text-sm font-semibold text-slate-700">조직명 <span className="text-red-500">*</span></span>
                                        <input
                                            value={organizationForm.organizationName}
                                            onChange={event => handleOrganizationFormChange('organizationName', event.target.value)}
                                            maxLength={100}
                                            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                            placeholder="조직명을 입력해 주세요."
                                        />
                                    </label>

                                    <label className="block">
                                        <span className="mb-2 block text-sm font-semibold text-slate-700">조직 유형</span>
                                        <input
                                            value={organizationDetail?.organizationType === 'COMPANY' ? '기업' : '개인 조직'}
                                            disabled
                                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                                        />
                                    </label>

                                    <label className="block">
                                        <span className="mb-2 block text-sm font-semibold text-slate-700">사업자등록번호</span>
                                        <input
                                            value={organizationForm.businessNumber}
                                            onChange={event => handleOrganizationFormChange('businessNumber', event.target.value)}
                                            maxLength={20}
                                            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                            placeholder="사업자등록번호를 입력해 주세요."
                                        />
                                    </label>

                                    <label className="block">
                                        <span className="mb-2 block text-sm font-semibold text-slate-700">대표자명</span>
                                        <input
                                            value={organizationForm.representativeName}
                                            onChange={event => handleOrganizationFormChange('representativeName', event.target.value)}
                                            maxLength={100}
                                            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                            placeholder="대표자명을 입력해 주세요."
                                        />
                                    </label>

                                    <label className="block md:col-span-2">
                                        <span className="mb-2 block text-sm font-semibold text-slate-700">연락처 이메일</span>
                                        <input
                                            type="email"
                                            value={organizationForm.contactEmail}
                                            onChange={event => handleOrganizationFormChange('contactEmail', event.target.value)}
                                            maxLength={255}
                                            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                            placeholder="contact@example.com"
                                        />
                                    </label>
                                </div>

                                <div className="flex justify-end border-t border-slate-100 pt-5">
                                    <button
                                        type="button"
                                        onClick={handleOrganizationSave}
                                        disabled={isOrganizationSaving || isOrganizationLoading || !organizationDetail}
                                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {isOrganizationSaving && <LoaderCircle size={16} className="animate-spin" />}
                                        {isOrganizationSaving ? '저장 중...' : '변경사항 저장'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )

            case 'members':

                return renderMembers()

            case 'invitations':

                return (
                    <OrganizationInvitationManagement
                        organizationId={Number(organizationId)}
                    />
                )

            case 'templates':

                return (
                    <PagePlaceholder
                        title="양식 관리"
                        description="조직에서 사용할 문서 양식을 관리하는 기능입니다."
                    />
                )

            default:
                return null
        }
    }

    // =================================================
    // 메인 화면
    // =================================================

    return (
        <div className="min-h-[calc(100vh-80px)] bg-slate-100">

            <div className="flex min-h-[calc(100vh-80px)]">

                {/* 좌측 조직 메뉴 */}
                <aside className="w-64 shrink-0 border-r border-slate-200 bg-white">

                    <div className="border-b border-slate-200 p-6">

                        <button
                            onClick={() => navigate('/mypage')}
                            className="mb-5 flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
                        >
                            <ArrowLeft size={16} />
                            마이페이지
                        </button>

                        <div className="flex items-center gap-3">

                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Building2 size={23} />
                            </div>

                            <div className="min-w-0">

                                <p className="truncate font-bold text-slate-900">
                                    {organization.organizationName}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    OWNER 관리
                                </p>

                            </div>

                        </div>

                    </div>

                    <nav className="space-y-1 p-4">

                        {menus.map(menu => {

                            const Icon = menu.icon
                            const selected = activeMenu === menu.key

                            return (
                                <div key={menu.key}>

                                    <button
                                        onClick={() => changeMenu(menu.key)}
                                        className={`flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition ${
                                            selected
                                                ? 'bg-blue-50 text-blue-700'
                                                : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >

                                        <span className="flex items-center gap-3">
                                            <Icon size={19} />
                                            {menu.label}
                                        </span>

                                        {selected && (
                                            <ChevronRight size={17} />
                                        )}

                                    </button>

                                    {/* 회원 관리 하위 메뉴 */}
                                    {menu.key === 'members' && selected && (

                                        <div className="ml-9 mt-1 space-y-1 border-l border-slate-200 pl-3">

                                            <button
                                                onClick={() => changeMemberTab('list')}
                                                className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm ${
                                                    activeMemberTab === 'list'
                                                        ? 'bg-blue-50 font-semibold text-blue-700'
                                                        : 'text-slate-500 hover:bg-slate-50'
                                                }`}
                                            >
                                                <Users size={15} />
                                                회원 목록
                                            </button>

                                            <button
                                                onClick={() => changeMemberTab('history')}
                                                className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm ${
                                                    activeMemberTab === 'history'
                                                        ? 'bg-blue-50 font-semibold text-blue-700'
                                                        : 'text-slate-500 hover:bg-slate-50'
                                                }`}
                                            >
                                                <History size={15} />
                                                회원 이력
                                            </button>

                                        </div>

                                    )}

                                </div>
                            )
                        })}

                    </nav>

                </aside>

                {/* 우측 콘텐츠 */}
                <main className="min-w-0 flex-1 p-6 lg:p-10">

                    <div className="mx-auto max-w-6xl">

                        <div className="mb-8">

                            <p className="text-sm text-slate-500">
                                조직 관리
                            </p>

                            <h1 className="mt-2 text-2xl font-bold text-slate-900">
                                {organization.organizationName}
                            </h1>

                        </div>

                        {renderContent()}

                    </div>

                </main>

            </div>

            {/* =========================================
                회원 소속 해제 확인 모달
            ========================================= */}

            {selectedMember && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">

                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                        <div className="flex items-start justify-between">

                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
                                <UserMinus size={22} />
                            </div>

                            <button
                                onClick={() => setSelectedMember(null)}
                                disabled={isRemoving}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={19} />
                            </button>

                        </div>

                        <h3 className="mt-5 text-lg font-bold text-slate-900">
                            조직에서 회원을 내보내시겠습니까?
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            <span className="font-semibold text-slate-800">
                                {selectedMember.memberName}
                            </span>
                            님을 이 조직에서 소속 해제합니다.
                        </p>

                        <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                            <p>• 해당 조직의 접근 권한이 해제됩니다.</p>
                            <p>• 회원의 doc_easy 계정은 유지됩니다.</p>
                            <p>• 소속 해제 이력이 기록됩니다.</p>
                        </div>

                        <div className="mt-6 flex gap-3">

                            <button
                                onClick={() => setSelectedMember(null)}
                                disabled={isRemoving}
                                className="flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                                취소
                            </button>

                            <button
                                onClick={handleRemoveMember}
                                disabled={isRemoving}
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >

                                {isRemoving && (
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                )}

                                {isRemoving
                                    ? '처리 중...'
                                    : '소속 해제'}

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    )
}

// =====================================================
// 대시보드 카드
// =====================================================

function DashboardCard({
                           icon,
                           title,
                           value,
                       }: {
    icon: React.ReactNode
    title: string
    value: string
}) {

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6">

            <div className="flex items-center gap-3 text-slate-500">
                {icon}
                <span className="text-sm">{title}</span>
            </div>

            <p className="mt-4 text-xl font-bold text-slate-900">
                {value}
            </p>

        </div>
    )
}

// =====================================================
// 기능 준비 중 페이지
// =====================================================

function PagePlaceholder({
                             title,
                             description,
                         }: {
    title: string
    description: string
}) {

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-8">

            <h2 className="text-xl font-bold text-slate-900">
                {title}
            </h2>

            <p className="mt-3 text-sm text-slate-500">
                {description}
            </p>

            <div className="mt-8 rounded-lg bg-slate-50 p-8 text-center text-sm text-slate-400">
                해당 기능은 다음 개발 단계에서 구현할 예정입니다.
            </div>

        </div>
    )
}