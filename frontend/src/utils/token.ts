
let accessToken: string | null = null
let csrfToken: string | null = null

export const token = {
    getAccessToken(): string | null {
        return accessToken
    },

    setAccessToken(value: string): void {
        accessToken = value
    },

    getCsrfToken(): string | null {
        return csrfToken
    },

    setCsrfToken(value: string): void {
        csrfToken = value
    },

    clearCsrfToken(): void {
        csrfToken = null
    },

    clear(): void {
        accessToken = null
    },

    clearAll(): void {
        accessToken = null
        csrfToken = null
    },

    hasToken(): boolean {
        return Boolean(accessToken)
    },
}
