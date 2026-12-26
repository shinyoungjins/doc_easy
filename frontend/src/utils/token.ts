
let accessToken: string | null = null

export const token = {
    getAccessToken(): string | null {
        return accessToken
    },

    setAccessToken(value: string): void {
        accessToken = value
    },

    clear(): void {
        accessToken = null
    },

    hasToken(): boolean {
        return Boolean(accessToken)
    },
}
