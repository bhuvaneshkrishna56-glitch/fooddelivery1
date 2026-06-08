import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '../hooks/redux'

interface Props {
  children: React.ReactNode
  roles?: string[]
}

export default function ProtectedRoute({ children, roles }: Props) {
  const { isAuthenticated, user } = useAppSelector((s) => s.auth)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && user && !roles.includes(user.role) && user.role !== 'admin') {
    const redirectMap: Record<string, string> = {
      restaurant: '/restaurant/dashboard',
      delivery: '/delivery/dashboard',
      admin: '/admin/dashboard',
      customer: '/',
    }
    return <Navigate to={redirectMap[user.role] || '/'} replace />
  }

  return <>{children}</>
}
