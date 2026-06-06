import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'

export default function DashboardLayout({ role }) {
  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      <Sidebar role={role} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
