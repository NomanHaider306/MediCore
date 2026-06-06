import { Link, useNavigate } from 'react-router-dom'

const roleLinks = {
  patient:     [{ to: '/patient',              label: 'Dashboard' },
                { to: '/patient/book',         label: 'Book Appointment' },
                { to: '/patient/appointments', label: 'My Appointments' }],
  doctor:      [{ to: '/doctor',              label: 'Dashboard' },
                { to: '/doctor/appointments', label: 'Appointments' }],
  admin:       [{ to: '/admin',          label: 'Dashboard' },
                { to: '/admin/doctors',  label: 'Doctors' },
                { to: '/admin/staff',    label: 'Staff' },
                { to: '/admin/revenue',  label: 'Revenue' }],
  pharmacist:  [{ to: '/pharmacist',           label: 'Dashboard' },
                { to: '/pharmacist/inventory', label: 'Inventory' }],
  receptionist:[{ to: '/receptionist',               label: 'Dashboard' },
                { to: '/receptionist/appointments',  label: 'Appointments' },
                { to: '/receptionist/history',       label: 'Patient History' }],
}

export default function Navbar({ role }) {
  const navigate = useNavigate()
  const user = JSON.parse(sessionStorage.getItem('hmsUser') || '{}')
  const links = roleLinks[role] || []

  function logout() {
    sessionStorage.removeItem('hmsUser')
    navigate('/')
  }

  return (
    <nav className="bg-primary text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold text-lg tracking-wide">HMS</span>
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className="text-sm hover:text-blue-200 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm opacity-80">{user.name}</span>
          <button onClick={logout}
            className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded-lg transition-colors">
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
