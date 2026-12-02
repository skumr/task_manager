import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { authApi } from '../api/authApi'

export default function Login() {
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const [credentials, setCredentials] = useState({ username: '', password: '' })
    const [registered, setRegistered] = useState(false);

    const loginMutation = useMutation({
        mutationFn: authApi.login,
        onSuccess: (userData) => {
            queryClient.setQueryData(['auth', 'me'], userData)
            navigate({ to: '/home' })
        },
        onError: (error) => {
            console.error('Login failed:', error)
        },
    })

    const registerMutation = useMutation({
        mutationFn: authApi.register,
        onSuccess: () => setRegistered(true),
        onError: (error) => {
            console.error('Registration failed:', error)
        },
    })

    const handleCredentialChange = (e) => {
        const {name, value} = e.target
        setCredentials((prev) => ({...prev, [name]: value}))
    }

    const handleLogin = (e) => {
        e.preventDefault()
        registerMutation.reset()
        setRegistered(false)
        loginMutation.mutate(credentials)
    }

    const handleRegister = () => {
        loginMutation.reset()
        registerMutation.mutate(credentials)
    }

    const isSubmitting = loginMutation.isPending || registerMutation.isPending
    const activeError = loginMutation.error || registerMutation.error
    const errorMessage = activeError
        ? activeError.response?.data?.detail || activeError.message || 'An error occurred'
        : null

    return (
        <div className="login-page">
            <div className="login-card">
            <h1>Login</h1>
            {errorMessage && <p className="form-error">{errorMessage}</p>}
            <form className="stack-form" onSubmit={handleLogin}>
                <input
                    type="text"
                    name="username"
                    placeholder="Username"
                    value={credentials.username}
                    onChange={handleCredentialChange}
                    required
                />
                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={credentials.password}
                    onChange={handleCredentialChange}
                    required
                />
                <button type="submit" disabled={isSubmitting}>
                    {loginMutation.isPending ? 'Logging in...' : 'Login'}
                </button>
                {registered && <p className="form-note">Account created. Log in.</p>}
                <button type="button" className="button-secondary" onClick={handleRegister} disabled={isSubmitting}>
                    {registerMutation.isPending ? 'Registering...' : 'Register'}
                </button>
            </form>
            </div>
        </div>
    )
        
}