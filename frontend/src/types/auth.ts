
export interface LoginRequest {
    email: string
    password: string
}

export interface LoginResponse {
    memberId: number
    email: string
    memberName: string | null
    tokenType: string
    accessToken: string
}

export interface RefreshResponse {
    tokenType: string
    accessToken: string
}

export interface MemberResponse {
    memberId: number
    email: string
    memberName: string
    phone: string | null
    status: string
}

export interface CsrfResponse {
    headerName: string
    token: string
}

// 회원가입 요청
export interface SignupRequest {
    email: string
    password: string
    memberName: string
    phone: string
}

// 회원가입 응답
export interface SignupResponse {
    memberId: number
    email: string
    memberName: string
    message: string
}
