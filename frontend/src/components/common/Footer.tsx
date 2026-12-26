
import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function Footer() {
    return (
        <footer className="border-t border-slate-200 bg-slate-50">
            <div className="mx-auto max-w-7xl px-6 py-10">

                <Link to="/">
                    <Logo size={32} />
                </Link>

                <p className="mt-4 text-sm text-slate-500">
                    누구나 쉽고 간편하게 이용하는 AI 문서 작성 플랫폼
                </p>

                <div className="mt-8 border-t border-slate-200 pt-6 text-sm text-slate-400">
                    © {new Date().getFullYear()} doco. All rights reserved.
                </div>

            </div>
        </footer>
    )
}
