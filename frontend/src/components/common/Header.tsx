
import { Link } from 'react-router-dom'
import Logo from './Logo'
import { useAuthModal } from '../../contexts/AuthModalContext'

export default function Header() {
    const { openLogin } = useAuthModal()

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
            <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6">

                <Link to="/">
                    <Logo size={40} />
                </Link>

                <nav className="hidden items-center gap-10 text-sm font-medium text-slate-600 md:flex">
                    <a href="/#features" className="hover:text-blue-600">
                        서비스 소개
                    </a>

                    <a href="/#templates" className="hover:text-blue-600">
                        문서 양식
                    </a>
                </nav>

                <button
                    type="button"
                    onClick={openLogin}
                    className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-[0.98]"
                >
                    로그인
                </button>

            </div>
        </header>
    )
}
