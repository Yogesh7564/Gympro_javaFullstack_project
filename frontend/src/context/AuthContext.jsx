import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate              = useNavigate()

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
    setLoading(false)
  }, [])

  const login = async (usernameOrEmail, password) => {
    const { data } = await api.post('/auth/login', { usernameOrEmail, password })
    const userData = data.data
    setUser(userData)
    localStorage.setItem('user',  JSON.stringify(userData))
    localStorage.setItem('token', userData.token)
    localStorage.setItem('roles', JSON.stringify(userData.roles))

    const roles = userData.roles || []
    if (roles.includes('ROLE_ADMIN'))   navigate('/dashboard/admin')
    else if (roles.includes('ROLE_TRAINER')) navigate('/dashboard/trainer')
    else navigate('/dashboard/member')
  }

  const logout = () => {
    setUser(null)
    localStorage.clear()
    navigate('/login')
    toast.success('Logged out successfully')
  }

  const register = async (formData) => {
    await api.post('/auth/register', formData)
    toast.success('Account created! Please sign in.')
    navigate('/login')
  }

  const hasRole = (role) => user?.roles?.includes(role)

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
