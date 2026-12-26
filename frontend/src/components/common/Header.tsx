
import { Link } from 'react-router-dom'
import { UserRound, LogOut } from 'lucide-react'

import Logo from './Logo'
import { useAuth } from '../../contexts/AuthContext'
import { useAuthModal } from '../../contexts/AuthModalContext'

export default function Header() {

    const { member, isAuthenticated, isLoading, logout } = useAuth()
    const { openLogin } = useAuthModal()

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">

            <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6">

                {/* 로고 */}
                <Link to="/">
                    <Logo size={40} />
                </Link>

                {/* 메뉴 */}
                <nav className="hidden items-center gap-10 text-sm font-medium text-slate-600 md:flex">

                    <a
                        href="/#features"
                        className="transition hover:text-blue-600"
                    >
                        서비스 소개
                    </a>

                    <a
                        href="/#templates"
                        className="transition hover:text-blue-600"
                    >
                        문서 양식
                    </a>

                </nav>

                {/* 인증 영역 */}
                {isLoading ? (

                    <div className="h-10 w-24" />

                ) : isAuthenticated ? (

                    <div className="flex items-center gap-4">

                        {/* 로그인 사용자 정보 */}
                        <div className="flex items-center gap-2">

                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                <UserRound size={19} />
                            </div>

                            <span className="hidden text-sm font-semibold text-slate-700 sm:block">
                                {member?.memberName
                                    ? `${member.memberName}님`
                                    : '회원님'}
                            </span>

                        </div>

                        {/* 로그아웃 */}
                        <button
                            type="button"
                            onClick={() => {
                                logout().catch((error) => {
                                    console.error('로그아웃 실패:', error)
                                })
                            }}
                            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition duration-150 hover:bg-slate-100"
                        >
                            <LogOut size={16} />
                            로그아웃
                        </button>

                    </div>

                ) : (

                    <button
                        type="button"
                        onClick={openLogin}
                        className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition duration-150 hover:bg-blue-700 active:scale-[0.98]"
                    >
                        로그인
                    </button>

                )}

            </div>

        </header>
    )
}
