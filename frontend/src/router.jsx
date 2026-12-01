import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from '@tanstack/react-router'
import { authQueryOptions } from './api/authQuery'
import NavBar from './components/NavBar'
import Home from './pages/Home'
import Tasks from './pages/Tasks'
import Login from './pages/Login'

export const RootRoute = createRootRouteWithContext()({
component: () => (<Outlet />),
})

const authenticatedRoute = createRoute({
  getParentRoute: () => RootRoute,
  id: 'authenticated',
  beforeLoad: async ({ context }) => {
    try {
      const user = await context.queryClient.ensureQueryData(authQueryOptions)
      if (!user) {
        throw redirect({ to: '/' })
      }
    } catch (err) {
      if (err.isRedirect) throw err
      throw redirect({ to: '/' }) // Redirect to login if getMe fails (e.g., 401)
    }
  },
  component: () => (
    <>
        <NavBar />
        <main style={{padding: '1rem'}}>
            <Outlet />
        </main>
    </>
    ),
})

const indexRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/home',
  component: Home,
})

const tasksRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/tasks',
  component: Tasks,
})

const loginRoute = createRoute({
  getParentRoute: () => RootRoute,
  path: '/',
  beforeLoad: async ({ context }) => {
    try {
      const user = await context.queryClient.ensureQueryData(authQueryOptions)
      if (user) {
        throw redirect({ to: '/home' })
      }
    } catch (err) {
      if (err.isRedirect) throw err
      // Not logged in -> stay on the login page
    }
  },
  component: Login,
})

// Nest indexRoute and tasksRoute inside authenticatedRoute
const routeTree = RootRoute.addChildren([
  authenticatedRoute.addChildren([indexRoute, tasksRoute]),
  loginRoute,
])

export const router = createRouter({
  routeTree,
  context: { queryClient: undefined },
})
