
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from 'react-router-dom'

import MainLayout from '../layouts/MainLayout'
import HomePage from '../pages/home/HomePage'
import MyPage from '../pages/member/MyPage'

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>

                <Route element={<MainLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/mypage" element={<MyPage />} />
                </Route>

                <Route
                    path="/login"
                    element={<Navigate to="/" replace />}
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    )
}
