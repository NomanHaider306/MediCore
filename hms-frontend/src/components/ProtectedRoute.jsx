import { Navigate, Outlet } from 'react-router-dom'

export default function ProtectedRoute({ role }) {
  const user = JSON.parse(sessionStorage.getItem('hmsUser') || 'null')
  if (!user || user.role !== role) {
    return <Navigate to={`/login/${role}`} replace />
  }
  return <Outlet />
}
