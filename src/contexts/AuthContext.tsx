import { createContext, useContext, useState, type ReactNode } from 'react'

export interface LocalUser {
  id: string
  email?: string
  user_metadata?: {
    full_name?: string
    avatar_url?: string
  }
}

interface AuthContextValue {
  user: LocalUser | null
  loading: boolean
  signInLocal: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const SIGNED_OUT_KEY = 'muses-signed-out'

const DEFAULT_LOCAL_USER: LocalUser = {
  id: 'local-user',
  email: 'Carnet local',
  user_metadata: {
    full_name: 'Muses',
  },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LocalUser | null>(() => {
    if (typeof window === 'undefined') return DEFAULT_LOCAL_USER
    return window.localStorage.getItem(SIGNED_OUT_KEY) === 'true' ? null : DEFAULT_LOCAL_USER
  })

  const signInLocal = async () => {
    window.localStorage.removeItem(SIGNED_OUT_KEY)
    setUser(DEFAULT_LOCAL_USER)
  }

  const signOut = async () => {
    window.localStorage.setItem(SIGNED_OUT_KEY, 'true')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: false,
        signInLocal,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
