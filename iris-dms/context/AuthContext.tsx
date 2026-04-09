'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

export type UserRole = 'citizen' | 'authority' | 'responder' | 'admin'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  mobile: string
  role: UserRole
  city: string
  district: string
  state: string
  pincode: string
  nic: string
  homeAddress?: string
  joinedAt: string
  token: string
}

interface AuthContextType {
  user: AuthUser | null
  token: string | null
  login: (user: AuthUser, token: string) => void
  logout: () => void
  updateUser: (updates: Partial<AuthUser>) => void
  isLoggedIn: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null, token: null,
  login: () => {}, logout: () => {}, updateUser: () => {},
  isLoggedIn: false,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('iris_user')
      const storedToken = localStorage.getItem('iris_token')
      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser))
        setToken(storedToken)
      }
    } catch {}
  }, [])

  const login = (u: AuthUser, t: string) => {
    setUser(u); setToken(t)
    localStorage.setItem('iris_user', JSON.stringify(u))
    localStorage.setItem('iris_token', t)
  }

  const logout = () => {
    setUser(null); setToken(null)
    localStorage.removeItem('iris_user')
    localStorage.removeItem('iris_token')
  }

  const updateUser = (updates: Partial<AuthUser>) => {
    if (!user) return
    const updated = { ...user, ...updates }
    setUser(updated)
    localStorage.setItem('iris_user', JSON.stringify(updated))
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, isLoggedIn: !!user && !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
