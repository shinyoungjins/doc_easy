
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    ArrowRight,
    BriefcaseBusiness,
    FileSignature,
    House,
    GraduationCap,
    Building2,
    Sparkles,
    LoaderCircle,
    ChevronRight,
    X,
    Users,
} from 'lucide-react'

import { useAuthModal } from '../../contexts/AuthModalContext'
import { useAuth } from '../../contexts/AuthContext'
import {
    organizationApi,
    type Organization,
} from '../../api/organizationApi'

const categories = [
    {
        title: '업무 문서',
        description: '보고서, 기안서, 회의록 등 업무에 필요한 문서',
        icon: BriefcaseBusiness,
    },
    {
        title: '계약 문서',
        description: '계약서, 합의서 등 다양한 계약 관련 문서',
        icon: FileSignature,
    },
    {
        title: '생활 문서',
        description: '신청서, 확인서 등 일상생활에 필요한 문서',
        icon: House,
    },
    {
        title: '교육 문서',
        description: '학습 및 교육에 필요한 다양한 양식',
        icon: GraduationCap,
    },
    {
        title: '조직 문서',
        description: '회사 및 조직에서 사용하는 전용 양식',
        icon: Building2,
    },
    {
        title: 'AI 문서 작성',
        description: 'AI와 대화하며 만드는 맞춤형 문서',
        icon: Sparkles,
    },
]

export default function HomePage() {
    const { openLogin } = useAuthModal()
    const { isAuthenticated, isLoading } = useAuth()
    const navigate = useNavigate()

    const [organizations, setOrganizations] = useState<Organization[]>([])
    const [isOrganizationLoading, setIsOrganizationLoading] = useState(false)
    const [organizationError, setOrganizationError] = useState('')
    const [isOrganizationModalOpen, setIsOrganizationModalOpen] = useState(false)

    // 내 워크스페이스 조회
    useEffect(() => {
        if (isLoading || !isAuthenticated) {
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
                console.error('워크스페이스 조회 실패:', error)

                if (mounted) {
                    setOrganizationError(
                        '워크스페이스 정보를 불러오지 못했습니다.',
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
    }, [isAuthenticated, isLoading])

    // 워크스페이스 선택 후 이동
    const moveToOrganization = (organization: Organization) => {
        setIsOrganizationModalOpen(false)

        const path =
            organization.role === 'OWNER'
                ? '/owner'
                : '/organization'

        navigate(`${path}/${organization.organizationId}`)
    }

    // 워크스페이스 모달 열기
    const handleMyOrganization = () => {
        if (!isAuthenticated) {
            openLogin()
            return
        }

        if (isOrganizationLoading || organizationError) {
            return
        }

        setIsOrganizationModalOpen(true)
    }

    // 새 워크스페이스 생성
    const handleCreateOwner = () => {
        setIsOrganizationModalOpen(false)
        navigate('/mypage')
    }

    return (
        <>
            {/* 메인 소개 영역 */}
            <section
                id="features"
                className="scroll-mt-24 bg-gradient-to-b from-blue-50 to-white px-6 py-24 text-center md:py-32"
            >
                <div className="mx-auto max-w-5xl">

                    <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
                        <Sparkles size={16} />
                        AI 기반 스마트 문서 작성 플랫폼
                    </span>

                    <h1 className="mt-8 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-6xl">
                        어려운 문서 작성,
                        <br />
                        <span className="text-blue-600">
                            이제 쉽고 간편하게.
                        </span>
                    </h1>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-500 md:text-lg">
                        복잡한 문서 작성부터 일상생활에 필요한 양식까지.
                        <br />
                        doco와 함께 시작하세요.
                    </p>

                    <div className="mt-10 flex flex-wrap justify-center gap-4">

                        <button
                            type="button"
                            onClick={openLogin}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-4 font-semibold text-white transition duration-150 hover:bg-blue-700 active:scale-[0.98]"
                        >
                            무료로 시작하기
                            <ArrowRight size={18} />
                        </button>

                        <a
                            href="#templates"
                            className="rounded-xl border border-slate-300 bg-white px-8 py-4 font-semibold text-slate-700 transition duration-150 hover:bg-slate-50"
                        >
                            문서 양식 둘러보기
                        </a>

                        <button
                            type="button"
                            onClick={handleMyOrganization}
                            disabled={isLoading || isOrganizationLoading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-8 py-4 font-semibold text-blue-600 transition duration-150 hover:bg-blue-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isOrganizationLoading ? (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <Building2 size={18} />
                            )}

                            워크스페이스
                            <ArrowRight size={18} />
                        </button>

                    </div>

                    {organizationError && isAuthenticated && (
                        <p className="mt-4 text-sm text-red-500">
                            {organizationError}

                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="ml-2 underline"
                            >
                                다시 시도
                            </button>
                        </p>
                    )}

                </div>
            </section>

            {/* 문서 카테고리 영역 */}
            <section
                id="templates"
                className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20"
            >
                <div className="mb-12 text-center">

                    <h2 className="text-3xl font-bold text-slate-900">
                        어떤 문서가 필요하신가요?
                    </h2>

                    <p className="mt-4 text-slate-500">
                        상황에 맞는 문서 양식을 선택해 보세요.
                    </p>

                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                    {categories.map((category) => {
                        const Icon = category.icon

                        return (
                            <button
                                key={category.title}
                                type="button"
                                onClick={openLogin}
                                className="group w-full rounded-2xl border border-slate-200 bg-white p-8 text-left transition duration-150 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg active:scale-[0.99]"
                            >
                                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <Icon size={28} />
                                </div>

                                <h3 className="mt-6 text-xl font-bold text-slate-900">
                                    {category.title}
                                </h3>

                                <p className="mt-3 text-sm leading-6 text-slate-500">
                                    {category.description}
                                </p>

                                <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-blue-600">
                                    시작하기

                                    <ArrowRight
                                        size={16}
                                        className="transition-transform duration-150 group-hover:translate-x-1"
                                    />
                                </div>
                            </button>
                        )
                    })}

                </div>
            </section>

            {/* 워크스페이스 선택 모달 */}
            {isOrganizationModalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsOrganizationModalOpen(false)
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="workspace-modal-title"
                        className="w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl"
                    >
                        <div className="mb-6 flex items-start justify-between">

                            <div>
                                <h2
                                    id="workspace-modal-title"
                                    className="text-xl font-bold text-slate-900"
                                >
                                    워크스페이스
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    이용할 워크스페이스를 선택해 주세요.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setIsOrganizationModalOpen(false)
                                }
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
                                aria-label="모달 닫기"
                            >
                                <X size={21} />
                            </button>

                        </div>

                        {organizations.length > 0 ? (
                            <div className="space-y-3">

                                {organizations.map((organization) => (
                                    <button
                                        key={organization.organizationId}
                                        type="button"
                                        onClick={() =>
                                            moveToOrganization(organization)
                                        }
                                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/50"
                                    >
                                        <div className="flex items-center gap-3">

                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                                <Building2 size={22} />
                                            </div>

                                            <div>
                                                <p className="font-semibold text-slate-800">
                                                    {organization.organizationName}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    {organization.organizationType === 'COMPANY'
                                                        ? '기업 조직'
                                                        : '개인 조직'}
                                                    {' · '}
                                                    {organization.role}
                                                    {' · '}
                                                    <Users
                                                        size={12}
                                                        className="inline"
                                                    />
                                                    {' '}
                                                    {organization.memberCount}명
                                                </p>
                                            </div>

                                        </div>

                                        <ChevronRight
                                            size={20}
                                            className="text-slate-400"
                                        />
                                    </button>
                                ))}

                                {/* 새 워크스페이스 생성 버튼 */}
                                <button
                                    type="button"
                                    onClick={handleCreateOwner}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 py-4 font-semibold text-blue-600 transition hover:bg-blue-50"
                                >
                                    <Building2 size={19} />
                                    새 워크스페이스 만들기
                                    <ArrowRight size={17} />
                                </button>

                            </div>
                        ) : (
                            <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">

                                <Building2
                                    size={36}
                                    className="mx-auto text-slate-400"
                                />

                                <p className="mt-4 font-semibold text-slate-800">
                                    아직 가입된 워크스페이스가 없습니다.
                                </p>

                                <p className="mt-2 text-sm text-slate-500">
                                    OWNER 서비스를 신청하고 나만의 워크스페이스를 만들어 보세요.
                                </p>

                                <button
                                    type="button"
                                    onClick={handleCreateOwner}
                                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                                >
                                    OWNER 만들기
                                    <ArrowRight size={17} />
                                </button>

                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setIsOrganizationModalOpen(false)}
                            className="mt-6 w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                            닫기
                        </button>

                    </div>
                </div>
            )}
        </>
    )
}
