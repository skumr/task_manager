import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { authApi } from '../api/authApi'

export default function Login() {
    const queryClient = useQueryClient()
    const [credentials, setCredentials] = useState({ username: '', password: '' })
    const navigate = useNavigate()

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
        onError: (error) => {
            console.error('Registration failed:', error)
        },
    })

    /*
    const logoutMutation = useMutation({
        mutationFn: authApi.logout,
        onSuccess: () => {
            queryClient.setQueryData(['authUser'], null)
            queryClient.clear() // Clear all cached queries on logout
        },
        onError: (error) => {
            console.error('Logout failed:', error)
        },
    }) */

    const handleCredentialChange = (e) => {
        const {name, value} = e.target
        setCredentials((prev) => ({...prev, [name]: value}))
    }

    const handleLogin = (e) => {
        e.preventDefault()
        registerMutation.reset()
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

    /*if (isCheckingAuth) {
        return <div>Loading...</div>
    }*/

    {/*if (user) {
        return (
            <div>
                <h1>Welcome, {user.username}!</h1>
                <button onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending}>
                    {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                </button>
            </div>
        )
    }*/}

    return (
        <div>
            <h1>Login</h1>
            {errorMessage && <p style={{color: 'red'}}>{errorMessage}</p>}
            <form onSubmit={handleLogin}>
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
                <button type="button" onClick={handleRegister} disabled={isSubmitting}>
                    {registerMutation.isPending ? 'Registering...' : 'Register'}
                </button>
            </form>
        </div>
    )
        
}