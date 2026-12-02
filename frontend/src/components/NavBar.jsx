import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { authApi } from '../api/authApi'
import { authQueryOptions } from '../api/authQuery'

export default function NavBar() {
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const { data: user } = useQuery(authQueryOptions)

    const logoutMutation = useMutation({
        mutationFn: authApi.logout,
        onSuccess: () => {
            queryClient.setQueryData(['auth', 'me'], null)
            navigate({ to: '/' })
            queryClient.clear()
        },
        onError: (error) => {
            console.error('Logout failed:', error)
        },
    })

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <h1 className="text-2xl font-bold">
                    Welcome, {user?.username}!
                </h1>
                <ul className="navbar-menu">
                    <li className="navbar-item">
                        <Link
                            to="/home"
                            className="navbar-link"
                            activeProps={{ className: 'navbar-link active' }}
                            activeOptions={{ exact: true }}
                        >
                            Home
                        </Link>
                    </li>
                    <li className="navbar-item">
                        <Link
                            to="/tasks"
                            className="navbar-link"
                            activeProps={{ className: 'navbar-link active' }}
                        >
                            All Tasks
                        </Link>
                    </li>
                    <li className="navbar-item">
                        <button
                            className="navbar-link logout-button"
                            onClick={() => logoutMutation.mutate()}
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
