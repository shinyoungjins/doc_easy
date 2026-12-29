
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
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
} from 'lucide-react'

import { organizationApi } from '../../api/organizationApi'
import type { Organization } from '../../api/organizationApi'

type MenuKey = 'dashboard' | 'info' | 'members' | 'invitations' | 'templates'

const menus = [
    { key: 'dashboard' as MenuKey, label: '조직 대시보드', icon: LayoutDashboard },
    { key: 'info' as MenuKey, label: '조직 정보', icon: Building2 },
    { key: 'members' as MenuKey, label: '회원 관리', icon: Users },
    { key: 'invitations' as MenuKey, label: '초대 관리', icon: Mail },
    { key: 'templates' as MenuKey, label: '양식 관리', icon: Files },
]

export default function OwnerOrganizationPage() {
    const { organizationId } = useParams<{ organizationId: string }>()
    const navigate = useNavigate()

    const [organization, setOrganization] =
        useState<Organization | null>(null)

    const [activeMenu, setActiveMenu] =
        useState<MenuKey>('dashboard')

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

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
                        item.organizationId === Number(organizationId)
                )

                if (!selectedOrganization) {
                    setError('접근할 수 없는 조직입니다.')
                    return
                }

                setOrganization(selectedOrganization)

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
    }, [organizationId])

    const renderContent = () => {
        if (!organization) return null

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
                            <div className="rounded-xl border border-slate-200 bg-white p-6">
                                <div className="flex items-center gap-3 text-slate-500">
                                    <Building2 size={20} />
                                    <span className="text-sm">조직 유형</span>
                                </div>
                                <p className="mt-4 text-xl font-bold text-slate-900">
                                    {organization.organizationType === 'COMPANY'
                                        ? '기업'
                                        : '개인 조직'}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-white p-6">
                                <div className="flex items-center gap-3 text-slate-500">
                                    <Users size={20} />
                                    <span className="text-sm">소속 회원</span>
                                </div>
                                <p className="mt-4 text-xl font-bold text-slate-900">
                                    {organization.memberCount}명
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-white p-6">
                                <div className="flex items-center gap-3 text-slate-500">
                                    <ShieldCheckIcon />
                                    <span className="text-sm">내 권한</span>
                                </div>
                                <p className="mt-4 text-xl font-bold text-blue-600">
                                    OWNER
                                </p>
                            </div>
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
                    <PagePlaceholder
                        title="조직 정보"
                        description="조직의 기본 정보와 연락처를 관리하는 기능입니다."
                    />
                )

            case 'members':
                return (
                    <PagePlaceholder
                        title="회원 관리"
                        description="조직에 소속된 회원을 조회하고 관리하는 기능입니다."
                    />
                )

            case 'invitations':
                return (
                    <PagePlaceholder
                        title="초대 관리"
                        description="이메일로 회원을 초대하고 초대 현황을 관리하는 기능입니다."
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

    return (
        <div className="min-h-[calc(100vh-80px)] bg-slate-100">
            <div className="flex min-h-[calc(100vh-80px)]">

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
                                <button
                                    key={menu.key}
                                    onClick={() => setActiveMenu(menu.key)}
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
                            )
                        })}
                    </nav>
                </aside>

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
        </div>
    )
}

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

function ShieldCheckIcon() {
    return <Building2 size={20} />
}
