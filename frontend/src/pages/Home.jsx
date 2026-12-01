import { useQuery } from '@tanstack/react-query'
import { authQueryOptions } from '../api/authQuery'

export default function Home() {
    const { data: user } = useQuery(authQueryOptions)

    return (
        <div>
            <h1>Welcome, {user?.username}!</h1>
            
        </div>
    )
}
