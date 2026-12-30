
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import {
    LayoutDashboard,
    Users,
    Files,
    Building2,
    Search,
    RefreshCw,
    LoaderCircle,
    AlertCircle,
    ChevronRight,
} from 'lucide-react'

import { organizationApi } from '../../api/organizationApi'

import type {
    Organization,
    OrganizationMember,
} from '../../api/organizationApi'

// =====================================================
// 메뉴 타입
// =====================================================

type MenuKey = 'dashboard' | 'members' | 'templates'

const menus = [
    {
        key: 'dashboard' as MenuKey,
        label: '조직 대시보드',
        icon: LayoutDashboard,
    },
    {
        key: 'members' as MenuKey,
        label: '회원 목록',
        icon: Users,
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
    }).format(date)
}

// =====================================================
// USER 조직 페이지
// =====================================================

export default function UserOrganizationPage() {

    const { organizationId } =
        useParams<{ organizationId: string }>()

    const navigate = useNavigate()

    const [organization, setOrganization] =
        useState<Organization | null>(null)

    const [members, setMembers] =
        useState<OrganizationMember[]>([])

    const [activeMenu, setActiveMenu] =
        useState<MenuKey>('dashboard')

    const [searchText, setSearchText] = useState('')

    const [isLoading, setIsLoading] = useState(true)

    const [isMembersLoading, setIsMembersLoading] =
        useState(false)

    const [error, setError] = useState('')

    // =================================================
    // 조직 정보 조회
    // =================================================

    const fetchOrganization = useCallback(async () => {

        if (!organizationId || !/^\d+$/.test(organizationId)) {
            setError('올바르지 않은 조직 주소입니다.')
            setIsLoading(false)
            return
        }

        try {

            setIsLoading(true)
            setError('')

            const organizations =
                await organizationApi.getMyOrganizations()

            const selectedOrganization = organizations.find(
                item =>
                    item.organizationId === Number(organizationId)
            )

            if (!selectedOrganization) {
                setError('접근할 수 없는 조직입니다.')
                return
            }


            // OWNER는 OWNER 전용 페이지로 이동
            if (selectedOrganization.role === 'OWNER') {
                navigate(`/owner/${organizationId}`, {
                    replace: true,
                })
                return
            }

            if (selectedOrganization.role !== 'USER') {
                setError('조직 접근 권한이 없습니다.')
                return
            }

            setOrganization(selectedOrganization)

        } catch (error) {

            console.error('조직 정보 조회 실패:', error)

            setError('조직 정보를 불러오지 못했습니다.')

        } finally {

            setIsLoading(false)

        }

    }, [organizationId, navigate])

    // =================================================
    // 조직 회원 목록 조회
    // =================================================

    const fetchMembers = useCallback(async () => {

        if (!organizationId) return

        try {

            setIsMembersLoading(true)

            const response = await organizationApi.getMembers(
                Number(organizationId)
            )

            setMembers(response)

        } catch (error) {

            console.error('회원 목록 조회 실패:', error)

            setError('회원 목록을 불러오지 못했습니다.')

        } finally {

            setIsMembersLoading(false)

        }

    }, [organizationId])

    // =================================================
    // 최초 데이터 조회
    // =================================================

    useEffect(() => {
        fetchOrganization()
    }, [fetchOrganization])

    // 조직 정보 확인 후 회원 목록 조회
    useEffect(() => {

        if (organization?.role === 'USER') {
            fetchMembers()
        }

    }, [organization, fetchMembers])

    // =================================================
    // 회원 검색
    // =================================================

    const filteredMembers = useMemo(() => {

        const keyword = searchText.trim().toLowerCase()

        if (!keyword) return members

        return members.filter(member =>
            member.memberName.toLowerCase().includes(keyword) ||
            member.email.toLowerCase().includes(keyword)
        )

    }, [members, searchText])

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
    // 접근 오류 화면
    // =================================================

    if (error || !organization) {

        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center">

                <AlertCircle
                    size={38}
                    className="text-red-500"
                />

                <p className="mt-4 text-sm text-slate-600">
                    {error || '조직 정보를 찾을 수 없습니다.'}
                </p>

                <button
                    onClick={() => navigate('/mypage')}
                    className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                >
                    마이페이지로 이동
                </button>

            </div>
        )

    }

    // =================================================
    // 대시보드
    // =================================================

    const renderDashboard = () => (

        <div className="space-y-6">

            <div>
                <h2 className="text-xl font-bold text-slate-900">
                    조직 대시보드
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    소속 조직의 기본 정보를 확인할 수 있습니다.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white p-6">

                    <div className="flex items-center gap-3 text-slate-500">
                        <Building2 size={20} />
                        <span className="text-sm">조직명</span>
                    </div>

                    <p className="mt-4 text-lg font-bold text-slate-900">
                        {organization.organizationName}
                    </p>

                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">

                    <div className="flex items-center gap-3 text-slate-500">
                        <Users size={20} />
                        <span className="text-sm">소속 회원</span>
                    </div>

                    <p className="mt-4 text-2xl font-bold text-slate-900">
                        {organization.memberCount}명
                    </p>

                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">

                    <div className="flex items-center gap-3 text-slate-500">
                        <Building2 size={20} />
                        <span className="text-sm">조직 유형</span>
                    </div>

                    <p className="mt-4 text-lg font-bold text-slate-900">
                        {organization.organizationType === 'COMPANY'
                            ? '기업'
                            : '개인'}
                    </p>

                </div>

            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">

                <h3 className="font-bold text-slate-900">
                    이용 안내
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                    조직에서 공유한 양식을 이용할 수 있습니다.
                    회원 목록에서는 현재 조직에 소속된 회원을 확인할 수 있습니다.
                </p>

            </div>

        </div>

    )

    // =================================================
    // 회원 목록
    // =================================================

    const renderMembers = () => (

        <div className="space-y-6">

            <div>
                <h2 className="text-xl font-bold text-slate-900">
                    회원 목록
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    현재 조직에 소속된 회원을 조회할 수 있습니다.
                </p>
            </div>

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

                    <div className="p-12 text-center text-sm text-slate-500">
                        {searchText
                            ? '검색 결과가 없습니다.'
                            : '소속된 회원이 없습니다.'}
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[600px] text-left text-sm">

                            <thead className="bg-slate-50 text-slate-500">

                            <tr>
                                <th className="px-5 py-4 font-medium">
                                    회원
                                </th>

                                <th className="px-5 py-4 font-medium">
                                    이메일
                                </th>

                                <th className="px-5 py-4 font-medium">
                                    권한
                                </th>

                                <th className="px-5 py-4 font-medium">
                                    가입일
                                </th>
                            </tr>

                            </thead>

                            <tbody className="divide-y divide-slate-100">

                            {filteredMembers.map(member => (

                                <tr key={member.memberId}>

                                    <td className="px-5 py-4 font-semibold text-slate-800">
                                        {member.memberName}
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

                                    <td className="px-5 py-4 text-slate-500">
                                        {formatDate(member.joinedAt)}
                                    </td>

                                </tr>

                            ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            <p className="text-xs text-slate-400">
                회원 조회 전용 화면입니다. 회원 소속 해제 및 초대 기능은 OWNER만 사용할 수 있습니다.
            </p>

        </div>

    )

    // =================================================
    // 양식 관리
    // 현재 공유 양식 API 연결 전 기본 화면
    // =================================================

    const renderTemplates = () => (

        <div className="rounded-xl border border-slate-200 bg-white p-8">

            <div className="flex items-center gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Files size={24} />
                </div>

                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        양식 관리
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        조직에서 공유한 양식을 확인하고 사용할 수 있습니다.
                    </p>
                </div>

            </div>

            <div className="mt-8 rounded-xl bg-slate-50 p-10 text-center">

                <Files
                    size={38}
                    className="mx-auto text-slate-300"
                />

                <p className="mt-4 font-semibold text-slate-700">
                    공유된 양식을 불러올 준비 중입니다.
                </p>

                <p className="mt-2 text-sm text-slate-500">
                    OWNER가 공유한 양식을 이곳에서 확인할 수 있도록 연결할 예정입니다.
                </p>

            </div>

        </div>

    )

    // =================================================
    // 최종 화면
    // =================================================

    return (

        <div className="min-h-screen bg-slate-50">

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

                {/* 상단 조직 정보 */}

                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Building2 size={16} />
                            내 조직
                            <ChevronRight size={14} />
                            {organization.organizationName}
                        </div>

                        <h1 className="mt-3 text-2xl font-bold text-slate-900">
                            {organization.organizationName}
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            일반 회원
                        </p>
                    </div>

                    <button
                        onClick={() => navigate('/mypage')}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                        마이페이지
                    </button>

                </div>

                {/* 좌측 메뉴 + 우측 콘텐츠 */}

                <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">

                    <aside className="h-fit rounded-xl border border-slate-200 bg-white p-3">

                        <div className="px-3 py-4">
                            <p className="text-xs font-semibold text-slate-400">
                                ORGANIZATION
                            </p>

                            <p className="mt-1 font-bold text-slate-800">
                                조직 서비스
                            </p>
                        </div>

                        <nav className="space-y-1">

                            {menus.map(menu => {

                                const Icon = menu.icon

                                return (

                                    <button
                                        key={menu.key}
                                        onClick={() => setActiveMenu(menu.key)}
                                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                                            activeMenu === menu.key
                                                ? 'bg-blue-50 text-blue-600'
                                                : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >

                                        <Icon size={18} />

                                        {menu.label}

                                        {activeMenu === menu.key && (
                                            <ChevronRight
                                                size={16}
                                                className="ml-auto"
                                            />
                                        )}

                                    </button>

                                )

                            })}

                        </nav>

                        <div className="mt-5 border-t border-slate-100 px-3 pt-4">

                            <p className="text-xs leading-5 text-slate-400">
                                조직 운영 및 회원 관리는 OWNER 권한으로 이용할 수 있습니다.
                            </p>

                        </div>

                    </aside>

                    <main className="min-w-0">

                        {activeMenu === 'dashboard' && renderDashboard()}

                        {activeMenu === 'members' && renderMembers()}

                        {activeMenu === 'templates' && renderTemplates()}

                    </main>

                </div>

            </div>

        </div>

    )

}
