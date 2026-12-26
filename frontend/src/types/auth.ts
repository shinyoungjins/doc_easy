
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

export interface MemberResponse {
    memberId: number
}
