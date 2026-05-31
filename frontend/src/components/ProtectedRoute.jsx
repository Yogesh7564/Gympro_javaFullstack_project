import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
    </div>
  )

  if (!user) return <Navigate to="/login" replace />

  if (roles && !roles.some(r => user.roles?.includes(r))) {
    return <Navigate to="/" replace />
  }

  return children ? children : <Outlet />
}
