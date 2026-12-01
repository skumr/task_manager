import { api } from './client'

export const authApi = {
    getMe: () => api.get('/auth/me').then((res) => res.data),
    login: (credentials) => api.post('/auth/login', credentials).then((res) => res.data),
    register: (credentials) => api.post('/auth/register', credentials).then((res) => res.data),
    logout: () => api.post('/auth/logout').then((res) => res.data),
}