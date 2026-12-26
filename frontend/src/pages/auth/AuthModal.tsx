
import Modal from '../../components/common/Modal'
import { useAuthModal } from '../../contexts/AuthModalContext'
import LoginPage from './LoginPage'

export default function AuthModal() {
    const { modalType, closeModal, openLogin } = useAuthModal()

    return (
        <Modal
            isOpen={modalType !== null}
            onClose={closeModal}
            maxWidth="max-w-md"
        >
            {modalType === 'login' && <LoginPage />}

            {modalType === 'signup' && (
                <div className="py-8 text-center">
                    <h2 className="text-2xl font-bold">회원가입</h2>
                    <p className="mt-3 text-slate-500">
                        회원가입 화면 준비 중입니다.
                    </p>
                    <button
                        onClick={openLogin}
                        className="mt-6 text-sm font-semibold text-blue-600"
                    >
                        로그인으로 돌아가기
                    </button>
                </div>
            )}

            {modalType === 'forgotPassword' && (
                <div className="py-8 text-center">
                    <h2 className="text-2xl font-bold">비밀번호 찾기</h2>
                    <p className="mt-3 text-slate-500">
                        비밀번호 찾기 화면 준비 중입니다.
                    </p>
                    <button
                        onClick={openLogin}
                        className="mt-6 text-sm font-semibold text-blue-600"
                    >
                        로그인으로 돌아가기
                    </button>
                </div>
            )}
        </Modal>
    )
}
