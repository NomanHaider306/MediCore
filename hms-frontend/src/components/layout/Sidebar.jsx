import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, CalendarDays, Users, UserCog, BarChart3,
  Pill, ClipboardList, History, LogOut, Menu, X, Heart,
  Settings, User, ChevronRight, AlertTriangle,
} from 'lucide-react'
import api from '../../services/api.js'
import { sessionHospitalParams } from '../../lib/adminHospital.js'
import { cn } from '../../lib/utils.js'
import { useAuth } from '../../hooks/useAuth.js'
import Avatar from '../ui/Avatar.jsx'

const navByRole = {
  admin: [
    { to: '/admin',         icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/doctors', icon: UserCog,          label: 'Doctors' },
    { to: '/admin/staff',   icon: Users,            label: 'Staff' },
    { to: '/admin/revenue', icon: BarChart3,        label: 'Revenue' },
  ],
  doctor: [
    { to: '/doctor',              icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/doctor/appointments', icon: CalendarDays,    label: 'Appointments' },
  ],
  patient: [
    { to: '/patient',              icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/patient/book',         icon: CalendarDays,    label: 'Book Appointment' },
    { to: '/patient/appointments', icon: ClipboardList,   label: 'My Appointments' },
  ],
  pharmacist: [
    { to: '/pharmacist',             icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/pharmacist/inventory',   icon: Pill,            label: 'Inventory' },
    { to: '/pharmacist/expiry',      icon: AlertTriangle,   label: 'Expiry Alerts', badge: true },
  ],
  receptionist: [
    { to: '/receptionist',              icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/receptionist/appointments', icon: CalendarDays,    label: 'Appointments' },
    { to: '/receptionist/history',      icon: History,         label: 'Patient History' },
  ],
}

const roleLabel = {
  admin: 'Administrator',
  doctor: 'Doctor',
  patient: 'Patient',
  pharmacist: 'Pharmacist',
  receptionist: 'Receptionist',
}

export default function Sidebar({ role }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expiryCount, setExpiryCount] = useState(0)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const navItems = navByRole[role] ?? []

  useEffect(() => {
    if (role !== 'pharmacist') return
    api.get('/api/pharmacist/expiry-count', { params: sessionHospitalParams() })
      .then(({ data }) => setExpiryCount(data.count ?? 0))
      .catch(() => {})
  }, [role])

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-slate-100', collapsed && 'justify-center px-2')}>
        <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center flex-shrink-0">
          <Heart className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <span className="font-bold text-slate-900 text-base">MediCore</span>
            {role === 'admin' && user?.hospitalName ? (
              <p className="text-[10px] text-sky-600 -mt-0.5 font-medium truncate" title={user.hospitalName}>
                {user.hospitalName}
              </p>
            ) : (
              <p className="text-[10px] text-slate-400 -mt-0.5 font-medium uppercase tracking-wider">HMS</p>
            )}
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, badge }) => (
          <NavLink key={to} to={to} end={to === `/${role}`}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
              isActive
                ? 'bg-primary-50 text-primary-600'
                : 'text-slate-600 hover:text-primary-600 hover:bg-slate-50',
              collapsed && 'justify-center px-2',
            )}
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('w-5 h-5 flex-shrink-0', isActive ? 'text-primary-500' : 'text-slate-400 group-hover:text-primary-400')} />
                {!collapsed && <span>{label}</span>}
                {!collapsed && badge && expiryCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{expiryCount}</span>
                )}
                {!collapsed && isActive && !badge && <ChevronRight className="w-3 h-3 ml-auto text-primary-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-slate-100 px-3 py-4 space-y-1">
        <NavLink to={`/${role}/profile`}
          className={({ isActive }) => cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
            isActive ? 'bg-primary-50 text-primary-600' : 'text-slate-600 hover:text-primary-600 hover:bg-slate-50',
            collapsed && 'justify-center px-2',
          )}>
          <User className="w-5 h-5 flex-shrink-0 text-slate-400" />
          {!collapsed && <span>Profile</span>}
        </NavLink>
        <NavLink to={`/${role}/settings`}
          className={({ isActive }) => cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
            isActive ? 'bg-primary-50 text-primary-600' : 'text-slate-600 hover:text-primary-600 hover:bg-slate-50',
            collapsed && 'justify-center px-2',
          )}>
          <Settings className="w-5 h-5 flex-shrink-0 text-slate-400" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
        <button onClick={logout}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-red-500 hover:bg-red-50 transition-all duration-150',
            collapsed && 'justify-center px-2',
          )}>
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>

        {/* User info */}
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-3 mt-2 rounded-xl bg-slate-50">
            <Avatar name={user?.name ?? ''} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{user?.name ?? 'User'}</p>
              <p className="text-xs text-slate-500 truncate">{roleLabel[role]}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={cn(
        'hidden lg:flex flex-col bg-white border-r border-border transition-all duration-300 flex-shrink-0',
        collapsed ? 'w-16' : 'w-60',
      )}>
        <button
          onClick={() => setCollapsed(c => !c)}
          className="absolute top-5 -right-3.5 z-10 w-7 h-7 bg-white border border-border rounded-full flex items-center justify-center shadow-sm hover:shadow-card transition-shadow ml-[calc(100%-14px)]"
          style={{ position: 'relative' }}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5 text-slate-500" /> : <X className="w-3.5 h-3.5 text-slate-500" />}
        </button>
        <SidebarContent />
      </aside>

      {/* Mobile hamburger */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileOpen(true)}
          className="w-10 h-10 bg-white border border-border rounded-xl flex items-center justify-center shadow-card"
        >
          <Menu className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-white shadow-2xl h-full z-50">
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4">
              <X className="w-5 h-5 text-slate-500" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  )
}
