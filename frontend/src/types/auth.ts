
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
    systemRole: 'USER' | 'ADMIN'
}

export interface CsrfResponse {
    headerName: string
    token: string
}

export interface SignupRequest {
    email: string
    password: string
    memberName: string
    phone: string
}

export interface SignupResponse {
    memberId: number
    email: string
    memberName: string
    message: string
}
