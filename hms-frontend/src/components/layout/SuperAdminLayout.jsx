import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Building2, ClipboardList, PlusCircle, User, LogOut,
  Bell, ChevronDown,
} from 'lucide-react'
import { getPlatformAnalytics } from '../../services/api.js'
import { getSuperAdmin, clearSuperAdmin } from '../../lib/superAdminUtils.js'

const navItems = [
  { to: '/superadmin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/superadmin/hospitals', icon: Building2, label: 'Hospitals', badgeKey: 'hospitals' },
  { to: '/superadmin/requests', icon: ClipboardList, label: 'Requests', badgeKey: 'pending' },
  { to: '/superadmin/create-hospital', icon: PlusCircle, label: 'Create Hospital' },
  { to: '/superadmin/profile', icon: User, label: 'Profile' },
]

export default function SuperAdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = getSuperAdmin()
  const [counts, setCounts] = useState({ hospitals: 0, pending: 0 })
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    getPlatformAnalytics()
      .then(({ data }) => setCounts({
        hospitals: data.totalHospitals ?? 0,
        pending: data.pendingRequests ?? 0,
      }))
      .catch(() => {})
  }, [location.pathname])

  function logout() {
    clearSuperAdmin()
    navigate('/superadmin/login')
  }

  const initials = (user?.name ?? 'SA').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const breadcrumb = location.pathname.split('/').filter(Boolean).slice(1).join(' / ') || 'Dashboard'

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed left-0 top-0 h-full w-[260px] bg-slate-900 text-white flex flex-col z-30">
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg">MediCore</span>
            <span className="bg-violet-600 text-white text-xs rounded px-2 py-0.5">Platform</span>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center text-sm font-bold">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label, end, badgeKey }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="flex-1">{label}</span>
              {badgeKey === 'hospitals' && counts.hospitals > 0 && (
                <span className="bg-slate-600 text-xs px-1.5 py-0.5 rounded-full">{counts.hospitals}</span>
              )}
              {badgeKey === 'pending' && counts.pending > 0 && (
                <span className="bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full">{counts.pending}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
            <LogOut className="w-5 h-5" /> Logout
          </button>
          <p className="text-center text-[10px] text-slate-600 mt-3">MediCore Platform v2.0</p>
        </div>
      </aside>

      <div className="ml-[260px] min-h-screen">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between sticky top-0 z-20">
          <p className="text-sm text-slate-500 capitalize">{breadcrumb.replace(/-/g, ' ')}</p>
          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-lg hover:bg-slate-50 text-slate-400">
              <Bell className="w-5 h-5" />
              {counts.pending > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full" />
              )}
            </button>
            <div className="relative">
              <button onClick={() => setMenuOpen(o => !o)}
                className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-50">
                <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-xs font-bold">
                  {initials}
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-1 w-40 bg-white border border-slate-100 rounded-xl shadow-lg py-1 z-50">
                  <button onClick={() => { navigate('/superadmin/profile'); setMenuOpen(false) }}
                    className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">Profile</button>
                  <button onClick={logout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
