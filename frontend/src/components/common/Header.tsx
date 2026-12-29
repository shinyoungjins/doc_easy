
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    UserRound,
    LogOut,
    ChevronDown,
    UserCircle,
    Settings,
} from 'lucide-react'

import Logo from './Logo'
import { useAuth } from '../../contexts/AuthContext'
import { useAuthModal } from '../../contexts/AuthModalContext'

export default function Header() {
    const navigate = useNavigate()
    const { member, isAuthenticated, isLoading, logout } = useAuth()
    const { openLogin } = useAuthModal()

    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    // 외부 클릭 시 메뉴 닫기
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setIsMenuOpen(false)
            }
        }

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsMenuOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [])

    const handleLogout = async () => {
        setIsMenuOpen(false)

        try {
            await logout()
        } catch (error) {
            console.error('로그아웃 실패:', error)
        } finally {
            navigate('/', { replace: true })
        }
    }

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

                    <div className="relative" ref={menuRef}>

                        {/* 사용자 이름 버튼 */}
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen(prev => !prev)}
                            aria-expanded={isMenuOpen}
                            aria-haspopup="menu"
                            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                                isMenuOpen
                                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            <UserRound size={18} />

                            <span>
                                {member?.memberName
                                    ? `${member.memberName}님`
                                    : '회원님'}
                            </span>

                            <ChevronDown
                                size={16}
                                className={`transition-transform duration-200 ${
                                    isMenuOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </button>

                        {/* 드롭다운 메뉴 */}
                        {isMenuOpen && (

                            <div
                                role="menu"
                                className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl"
                            >

                                <div className="border-b border-slate-100 px-4 py-3">
                                    <p className="text-sm font-semibold text-slate-800">
                                        {member?.memberName}님
                                    </p>

                                    <p className="mt-1 truncate text-xs text-slate-400">
                                        {member?.email}
                                    </p>
                                </div>

                                {/* 마이페이지 */}
                                <Link
                                    to="/mypage"
                                    role="menuitem"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center gap-3 px-4 py-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
                                >
                                    <UserCircle size={18} />
                                    마이페이지
                                </Link>

                                {/* 계정 설정 */}
                                <Link
                                    to="/mypage"
                                    role="menuitem"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center gap-3 px-4 py-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
                                >
                                    <Settings size={18} />
                                    계정 설정
                                </Link>

                                <div className="my-1 border-t border-slate-100" />

                                {/* 로그아웃 */}
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-500 transition hover:bg-red-50"
                                >
                                    <LogOut size={18} />
                                    로그아웃
                                </button>

                            </div>
                        )}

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
