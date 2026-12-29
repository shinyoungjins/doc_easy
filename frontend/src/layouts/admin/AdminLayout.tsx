
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard,
    Users,
    UserCheck,
    Building2,
    Files,
    Settings,
    LogOut,
    ShieldCheck,
    ChevronRight,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'

const menus = [
    { label: '대시보드', path: '/admin', icon: LayoutDashboard, end: true },
    { label: '회원 관리', path: '/admin/members', icon: Users },
    { label: 'OWNER 신청 관리', path: '/admin/owner-applications', icon: UserCheck },
    { label: '조직 관리', path: '/admin/organizations', icon: Building2 },
    { label: '양식 관리', path: '/admin/templates', icon: Files },
    { label: '시스템 설정', path: '/admin/settings', icon: Settings },
]

export default function AdminLayout() {
    const { member, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await logout()
            navigate('/', { replace: true })
        } catch {
            alert('로그아웃에 실패했습니다.')
        }
    }

    return (
        <div className="flex min-h-screen bg-slate-100">

            {/* 왼쪽 관리자 메뉴 */}
            <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-white">

                <div className="flex h-20 items-center gap-3 border-b border-slate-700 px-6">
                    <ShieldCheck size={27} className="text-blue-400" />
                    <div>
                        <h1 className="text-xl font-bold">DOCO</h1>
                        <p className="text-xs text-slate-400">ADMINISTRATOR</p>
                    </div>
                </div>

                <div className="px-5 py-6">
                    <p className="mb-4 px-2 text-xs font-semibold tracking-wider text-slate-500">
                        MANAGEMENT
                    </p>

                    <nav className="space-y-1">
                        {menus.map(item => {
                            const Icon = item.icon

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.end}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                                            isActive
                                                ? 'bg-blue-600 text-white'
                                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                        }`
                                    }
                                >
                                    <Icon size={19} />
                                    {item.label}
                                    <ChevronRight
                                        size={15}
                                        className="ml-auto opacity-50"
                                    />
                                </NavLink>
                            )
                        })}
                    </nav>
                </div>

                <div className="mt-auto border-t border-slate-700 p-5">
                    <div className="mb-4">
                        <p className="text-sm font-semibold">
                            {member?.memberName}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                            {member?.email}
                        </p>
                        <span className="mt-2 inline-flex rounded-full bg-blue-500/20 px-2 py-1 text-xs text-blue-300">
                            ADMIN
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                        <LogOut size={17} />
                        로그아웃
                    </button>
                </div>

            </aside>

            {/* 오른쪽 콘텐츠 */}
            <div className="ml-64 flex min-h-screen min-w-0 flex-1 flex-col">
                <main className="flex-1 p-8">
                    <Outlet />
                </main>

            </div>
        </div>
    )
}
