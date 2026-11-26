import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import api, {
  AUTH_TOKEN_KEY,
  UNAUTHORIZED_EVENT,
} from '../services/api'
import type { ApiResponse, LoginResult, User, UserRole } from '../types'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
  hasRole: (...roles: UserRole[]) => boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem(AUTH_TOKEN_KEY)
      setUser(null)
      setIsLoading(false)
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)

    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    }
  }, [])

  useEffect(() => {
    let isActive = true
    const token = localStorage.getItem(AUTH_TOKEN_KEY)

    if (!token) {
      setIsLoading(false)
      return
    }

    api
      .get<ApiResponse<User>>('/me')
      .then((response) => {
        if (isActive) {
          setUser(response.data.data)
        }
      })
      .catch(() => {
        if (isActive) {
          localStorage.removeItem(AUTH_TOKEN_KEY)
          setUser(null)
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [])

  const login = async (email: string, password: string): Promise<User> => {
    const response = await api.post<ApiResponse<LoginResult>>('/login', {
      email,
      password,
    })

    localStorage.setItem(AUTH_TOKEN_KEY, response.data.data.token)
    setUser(response.data.data.user)

    return response.data.data.user
  }

  const logout = async (): Promise<void> => {
    try {
      await api.post('/logout')
    } catch {
      // The local session is cleared even when the server token is gone.
    } finally {
      localStorage.removeItem(AUTH_TOKEN_KEY)
      setUser(null)
    }
  }

  const hasRole = (...roles: UserRole[]): boolean => {
    return user !== null && roles.includes(user.role)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.')
  }

  return context
}

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      <div className="flex items-center gap-3 text-sm font-medium text-body">
        <LoaderCircle className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} />
        Memuat sesi pengguna
      </div>
    </div>
  )
}

export function ProtectedRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <FullPageLoader />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export function RoleRoute({ roles }: { roles: UserRole[] }) {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <FullPageLoader />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <FullPageLoader />
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
