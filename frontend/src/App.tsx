
import AppRouter from './routes/AppRouter'
import AuthModalProvider from './contexts/AuthModalProvider'
import AuthModal from './pages/auth/AuthModal'

export default function App() {
    return (
        <AuthModalProvider>
            <AppRouter />
            <AuthModal />
        </AuthModalProvider>
    )
}
