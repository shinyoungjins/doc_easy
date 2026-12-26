
import axios from 'axios'
import { token } from '../utils/token'

const api = axios.create({
    baseURL: '/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
})

api.interceptors.request.use(
    (config) => {
        const accessToken = token.getAccessToken()

        if (accessToken) {
            config.headers.Authorization =
                `Bearer ${accessToken}`
        }

        return config
    },
    (error) => {
        return Promise.reject(error)
    },
)

export default api
