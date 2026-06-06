import { Navigate, Outlet } from 'react-router-dom'

export default function ProtectedRoute({ role }) {
  if (role === 'superadmin') {
    if (localStorage.getItem('role') !== 'superadmin') {
      return <Navigate to="/superadmin/login" replace />
    }
    return <Outlet />
  }

  const user = JSON.parse(sessionStorage.getItem('hmsUser') || 'null')
  if (!user || user.role !== role) {
    return <Navigate to={`/login/${role}`} replace />
  }
  if (role === 'admin' && !user.hospitalId) {
    return <Navigate to="/login/admin" replace />
  }
  return <Outlet />
}
