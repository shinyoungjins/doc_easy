
import AppRouter from './routes/AppRouter'

import AuthProvider from './contexts/AuthProvider'
import AuthModalProvider from './contexts/AuthModalProvider'

import AuthModal from './pages/auth/AuthModal'

export default function App() {
    return (
        <AuthProvider>
            <AuthModalProvider>

                <AppRouter />

                <AuthModal />

            </AuthModalProvider>
        </AuthProvider>
    )
}
