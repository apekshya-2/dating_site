import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import api, { getStoredToken, setStoredToken } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // 🔄 refresh user (page reload हुँदा)
  const refreshUser = useCallback(async () => {
    const token = getStoredToken()

    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const { data } = await api.get('/user')
      setUser(data)
    } catch (err) {
      setStoredToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  // 🔐 login
  const login = async (email, password) => {
  const res = await api.post("/login", { email, password })

  // 🔑 SAVE TOKEN
  localStorage.setItem("auth_token", res.data.token)

  setUser(res.data.user)

  return res.data.user
}

  // 🆕 register
  const register = useCallback(async (name, email, password, passwordConfirmation) => {
    const { data } = await api.post('/register', {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    })
    setStoredToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  // 🚪 logout
  const logout = useCallback(async () => {
    try {
      await api.post('/logout')
    } finally {
      setStoredToken(null)
      setUser(null)
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    login,
    register,
    logout,
    refreshUser,
  }), [user, loading, login, register, logout, refreshUser])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// 🔑 hook
export function useAuth() {
  const ctx = useContext(AuthContext)

  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return ctx
}