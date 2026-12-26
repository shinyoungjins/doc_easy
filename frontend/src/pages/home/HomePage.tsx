
import { useAuthModal } from '../../contexts/AuthModalContext'
import {
    ArrowRight,
    BriefcaseBusiness,
    FileSignature,
    House,
    GraduationCap,
    Building2,
    Sparkles,
} from 'lucide-react'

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

                    </div>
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
        </>
    )
}
