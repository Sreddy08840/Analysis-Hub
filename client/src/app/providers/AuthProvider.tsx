import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../../shared/api/authApi'
import type { User } from '../../shared/types/user'

type AuthContextValue = {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  setSession: (token: string, user: User) => void
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const STORAGE_KEY = 'analysis-hub.token'

function readToken() {
  const t = localStorage.getItem(STORAGE_KEY)
  return t && t.length > 0 ? t : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => readToken())
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const setToken = useCallback((t: string | null) => {
    setTokenState(t)
    if (!t) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, t)
  }, [])

  const setSession = useCallback(
    (t: string, u: User) => {
      setToken(t)
      setUser(u)
    },
    [setToken],
  )

  const refreshUser = useCallback(async () => {
    if (!token) {
      setUser(null)
      return
    }
    try {
      const { user: me } = await authApi.getMe(token)
      setUser(me)
    } catch {
      setToken(null)
      setUser(null)
    }
  }, [token, setToken])

  useEffect(() => {
    let cancelled = false
    async function bootstrap() {
      if (!token) {
        setIsLoading(false)
        return
      }
      try {
        const { user: me } = await authApi.getMe(token)
        if (!cancelled) setUser(me)
      } catch {
        if (!cancelled) {
          setToken(null)
          setUser(null)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    bootstrap()
    return () => {
      cancelled = true
    }
  }, [token, setToken])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login(email, password)
      setSession(res.token, res.user)
    },
    [setSession],
  )

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await authApi.register(name, email, password)
      setSession(res.token, res.user)
    },
    [setSession],
  )

  const logout = useCallback(async () => {
    if (token) {
      try {
        await authApi.logout(token)
      } catch {
        /* client clears session regardless */
      }
    }
    setToken(null)
    setUser(null)
  }, [token, setToken])

  const updateUser = useCallback((u: User) => setUser(u), [])

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      setSession,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
    }),
    [user, token, isLoading, setSession, login, register, logout, refreshUser, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
