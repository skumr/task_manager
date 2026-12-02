import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { authApi } from '../api/authApi'
import { authQueryOptions } from '../api/authQuery'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'

export default function NavBar() {
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const { data: user } = useQuery(authQueryOptions)

    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
    const closeMenu = () => setIsMenuOpen(false)

    const logoutMutation = useMutation({
        mutationFn: authApi.logout,
        onSuccess: () => {
            queryClient.setQueryData(['auth', 'me'], null)
            navigate({ to: '/' })
            queryClient.clear() // Clear all cached queries on logout
        },
        onError: (error) => {
            console.error('Logout failed:', error)
        },
    })

    return (
        <nav className="navbar">
            <div className="navbar-container">
                {/*<Link to="/home" className="navbar-logo" onClick={closeMenu}>
                    Placeholder
                </Link>
                <button className="navbar-toggle" onClick={toggleMenu}>
                    {isMenuOpen ? 'Close' : 'Menu'}
                </button>*/}
                <h1 className="text-2xl font-bold flex-container">
                    Welcome, {user?.username}!
                </h1>
                <ul className={`navbar-menu ${isMenuOpen ? 'open' : ''}`}>
                    <li className="navbar-item">
                        <Link
                            to="/home"
                            className="navbar-link"
                            activeProps={{ className: 'navbar-link active' }}
                            activeOptions={{ exact: true }}
                            onClick={closeMenu}
                        >
                            Home
                        </Link>
                    </li>
                    <li className="navbar-item">
                        <Link
                            to="/tasks"
                            className="navbar-link"
                            activeProps={{ className: 'navbar-link active' }}
                            onClick={closeMenu}
                        >
                            All Tasks
                        </Link>
                    </li>
                    <li className="navbar-item">
                        <button
                            className="navbar-link logout-button"
                            onClick={() => {
                                logoutMutation.mutate()
                                closeMenu()
                            }}
                            disabled={logoutMutation.isPending}
                        >
                            {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                        </button>
                    </li>
                </ul>
            </div>
        </nav>
    )
}