
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet,
} from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'

// 레이아웃
import MainLayout from '../layouts/MainLayout'
import AdminLayout from '../layouts/admin/AdminLayout'

// 일반 페이지
import HomePage from '../pages/home/HomePage'
import MyPage from '../pages/member/MyPage'

// 관리자 페이지
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminOwnerApplicationPage from '../pages/admin/AdminOwnerApplicationPage'

// 조직 페이지
import OwnerOrganizationPage from '../pages/owner/OwnerOrganizationPage'
import UserOrganizationPage from '../pages/organization/UserOrganizationPage'

// 조직 초대 수락 페이지
import OrganizationInvitationAcceptPage from '../pages/organization/OrganizationInvitationAcceptPage'


// =====================================================
// 관리자 권한 확인
// =====================================================

function AdminRoute() {

    const { member, isAuthenticated, isLoading } = useAuth()

    // 로그인 상태 확인 중
    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                관리자 권한 확인 중...
            </div>
        )
    }

    // 비로그인 회원 접근 차단
    if (!isAuthenticated) {
        return <Navigate to="/" replace />
    }

    // ADMIN 권한 확인
    if (member?.systemRole !== 'ADMIN') {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}


// =====================================================
// 메인 Router
// =====================================================

export default function AppRouter() {

    return (

        <BrowserRouter>

            <Routes>

                {/* =====================================
                    일반 서비스
                ===================================== */}

                <Route element={<MainLayout />}>

                    {/* 메인 페이지 */}
                    <Route
                        path="/"
                        element={<HomePage />}
                    />

                    {/* 마이페이지 */}
                    <Route
                        path="/mypage"
                        element={<MyPage />}
                    />

                    {/* OWNER 전용 조직 페이지 */}
                    <Route
                        path="/owner/:organizationId"
                        element={<OwnerOrganizationPage />}
                    />

                    {/* USER 전용 조직 페이지 */}
                    <Route
                        path="/organization/:organizationId"
                        element={<UserOrganizationPage />}
                    />

                    {/* =================================
                        조직 초대 수락 페이지
                        이메일 링크의 토큰을 전달받는다.
                    ================================= */}

                    <Route
                        path="/invitation/accept"
                        element={<OrganizationInvitationAcceptPage />}
                    />

                </Route>


                {/* =====================================
                    관리자 서비스
                ===================================== */}

                <Route element={<AdminRoute />}>

                    <Route element={<AdminLayout />}>

                        {/* 관리자 대시보드 */}
                        <Route
                            path="/admin"
                            element={<AdminDashboard />}
                        />

                        {/* OWNER 신청 관리 */}
                        <Route
                            path="/admin/owner-applications"
                            element={<AdminOwnerApplicationPage />}
                        />

                        {/* 관리자 회원 관리 */}
                        <Route
                            path="/admin/members"
                            element={<AdminDashboard />}
                        />

                        {/* 관리자 조직 관리 */}
                        <Route
                            path="/admin/organizations"
                            element={<AdminDashboard />}
                        />

                        {/* 관리자 양식 관리 */}
                        <Route
                            path="/admin/templates"
                            element={<AdminDashboard />}
                        />

                        {/* 관리자 설정 */}
                        <Route
                            path="/admin/settings"
                            element={<AdminDashboard />}
                        />

                    </Route>

                </Route>


                {/* =====================================
                    로그인 경로 처리
                ===================================== */}

                <Route
                    path="/login"
                    element={<Navigate to="/" replace />}
                />


                {/* =====================================
                    존재하지 않는 주소
                ===================================== */}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>

    )
}
