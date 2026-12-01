import { queryOptions } from "@tanstack/react-query"
import { authApi } from "../api/authApi"

export const authQueryOptions = queryOptions({
    queryKey: ['auth', 'me'],
    queryFn: authApi.getMe,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
})

