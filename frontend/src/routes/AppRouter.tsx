
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet,
} from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'

import MainLayout from '../layouts/MainLayout'
import AdminLayout from '../layouts/admin/AdminLayout'

import HomePage from '../pages/home/HomePage'
import MyPage from '../pages/member/MyPage'

import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminOwnerApplicationPage from '../pages/admin/AdminOwnerApplicationPage'
import OwnerOrganizationPage from '../pages/owner/OwnerOrganizationPage'

function AdminRoute() {
    const { member, isAuthenticated, isLoading } = useAuth()

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                관리자 권한 확인 중...
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/" replace />
    }

    if (member?.systemRole !== 'ADMIN') {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>

                {/* 일반 서비스 */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/mypage" element={<MyPage />} />

                    <Route
                        path="/owner/:organizationId"
                        element={<OwnerOrganizationPage />}
                    />
                </Route>

                {/* 관리자 서비스 */}
                <Route element={<AdminRoute />}>
                    <Route element={<AdminLayout />}>

                        <Route
                            path="/admin"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="/admin/owner-applications"
                            element={<AdminOwnerApplicationPage />}
                        />

                        <Route
                            path="/admin/members"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="/admin/organizations"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="/admin/templates"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="/admin/settings"
                            element={<AdminDashboard />}
                        />

                    </Route>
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
