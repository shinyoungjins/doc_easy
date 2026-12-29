
import {
    Users,
    Building2,
    FileText,
    UserCheck,
    ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const stats = [
    {
        title: '전체 회원',
        value: '-',
        description: '전체 가입 회원',
        icon: Users,
    },
    {
        title: '등록 조직',
        value: '-',
        description: '개인 및 기업 조직',
        icon: Building2,
    },
    {
        title: 'OWNER 승인 대기',
        value: '-',
        description: '검토가 필요한 신청',
        icon: UserCheck,
    },
    {
        title: '등록 양식',
        value: '-',
        description: '전체 문서 양식',
        icon: FileText,
    },
]

export default function AdminDashboard() {
    return (
        <div className="mx-auto max-w-7xl space-y-8">

            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    관리자 대시보드
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    doc_easy 서비스 운영 현황을 관리합니다.
                </p>
            </div>

            {/* 통계 */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(item => {
                    const Icon = item.icon

                    return (
                        <div
                            key={item.title}
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500">
                                    {item.title}
                                </p>

                                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                    <Icon size={22} />
                                </div>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-slate-900">
                                {item.value}
                            </p>

                            <p className="mt-2 text-xs text-slate-400">
                                {item.description}
                            </p>
                        </div>
                    )
                })}
            </div>

            {/* 빠른 메뉴 */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900">
                    빠른 관리
                </h2>

                <div className="mt-5 grid gap-4 md:grid-cols-2">

                    <Link
                        to="/admin/owner-applications"
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-5 transition hover:border-blue-300 hover:bg-blue-50/30"
                    >
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                <UserCheck size={24} />
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900">
                                    OWNER 신청 관리
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    신청 내역 확인 및 승인 관리
                                </p>
                            </div>
                        </div>

                        <ArrowRight size={20} className="text-slate-400" />
                    </Link>

                    <Link
                        to="/admin/members"
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-5 transition hover:border-blue-300 hover:bg-blue-50/30"
                    >
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                <Users size={24} />
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900">
                                    회원 관리
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    가입 회원 및 계정 상태 관리
                                </p>
                            </div>
                        </div>

                        <ArrowRight size={20} className="text-slate-400" />
                    </Link>

                </div>
            </section>

        </div>
    )
}
