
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
}

export interface CsrfResponse {
    headerName: string
    token: string
}
