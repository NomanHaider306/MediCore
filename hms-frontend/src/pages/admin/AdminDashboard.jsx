import { useState, useEffect } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Users, CalendarDays, TrendingUp, UserCog, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import StatCard from '../../components/ui/StatCard.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Badge from '../../components/ui/Badge.jsx'
import { formatCurrency, formatDate } from '../../lib/utils.js'
import api from '../../services/api.js'
import { adminHospitalParams } from '../../lib/adminHospital.js'

const revenueData = [
  { month: 'Jan', revenue: 18400, appointments: 210 },
  { month: 'Feb', revenue: 22000, appointments: 245 },
  { month: 'Mar', revenue: 19500, appointments: 230 },
  { month: 'Apr', revenue: 26000, appointments: 310 },
  { month: 'May', revenue: 23000, appointments: 280 },
  { month: 'Jun', revenue: 31000, appointments: 370 },
  { month: 'Jul', revenue: 28000, appointments: 340 },
]

const deptData = [
  { name: 'Cardiology',   value: 28, color: '#0EA5E9' },
  { name: 'Ortho',        value: 20, color: '#14B8A6' },
  { name: 'Neurology',    value: 15, color: '#8B5CF6' },
  { name: 'Pediatrics',   value: 22, color: '#F59E0B' },
  { name: 'General',      value: 15, color: '#10B981' },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-border shadow-card-hover rounded-xl p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{p.name === 'revenue' ? formatCurrency(p.value) : p.value}</span>
        </p>
      ))}
    </div>
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ doctors: 0, staff: 0, appointments: 0, revenue: 0 })
  const [recentAppts, setRecentAppts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const params = adminHospitalParams()
      if (!params.hospitalId) { setLoading(false); return }
      try {
        const [docRes, apptRes, revRes, staffRes] = await Promise.allSettled([
          api.get('/api/admin/doctors', { params }),
          api.get('/api/admin/appointments', { params }),
          api.get('/api/admin/revenue', { params }),
          api.get('/api/admin/staff-count', { params }),
        ])
        const doctors = docRes.status === 'fulfilled' ? docRes.value.data : []
        const appts   = apptRes.status === 'fulfilled' ? apptRes.value.data : []
        const revenue = revRes.status === 'fulfilled' ? revRes.value.data : []
        const staff   = staffRes.status === 'fulfilled' ? staffRes.value.data?.count ?? 0 : 0
        setStats({
          doctors: doctors.length,
          appointments: appts.length,
          revenue: revenue.reduce((s, r) => s + (r.amount ?? 0), 0),
          staff,
        })
        setRecentAppts(appts.slice(0, 5))
      } catch { /* use defaults */ }
      finally { setLoading(false) }
    }
    load()
  }, [user?.hospitalId])

  return (
    <div>
      <PageHeader
        title={`Good ${new Date().getHours() < 12 ? 'morning' : 'afternoon'}, ${user?.name ?? 'Admin'} 👋`}
        subtitle={user?.hospitalName
          ? `Managing ${user.hospitalName} — hospital-scoped dashboard`
          : "Here's what's happening at your hospital today."}
      />

      {/* Stats */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard icon={UserCog}      label="Doctors"      value={loading ? '—' : stats.doctors}      color="blue"   trend={5}  trendLabel="this month" />
        <StatCard icon={Users}        label="Staff"        value={loading ? '—' : stats.staff ?? 0}   color="purple" trend={2}  trendLabel="this month" />
        <StatCard icon={CalendarDays} label="Appointments" value={loading ? '—' : stats.appointments} color="teal"  trend={12} trendLabel="vs last month" />
        <StatCard icon={TrendingUp}   label="Total Revenue" value={loading ? '—' : formatCurrency(stats.revenue)} color="green" trend={8} trendLabel="vs last month" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue area chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-900">Revenue Overview</h3>
              <p className="text-xs text-slate-400 mt-0.5">Monthly revenue & appointments · 2026</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0EA5E9" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradAppt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#14B8A6" stopOpacity={0.20} />
                  <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue"      name="revenue"      stroke="#0EA5E9" strokeWidth={2} fill="url(#gradRevenue)" dot={false} />
              <Area type="monotone" dataKey="appointments" name="appointments" stroke="#14B8A6" strokeWidth={2} fill="url(#gradAppt)"    dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Department pie chart */}
        <div className="card">
          <h3 className="font-bold text-slate-900 mb-1">Dept. Distribution</h3>
          <p className="text-xs text-slate-400 mb-4">Appointments by speciality</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={deptData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {deptData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(val) => [`${val}%`, 'Share']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {deptData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                  <span className="text-slate-600">{d.name}</span>
                </div>
                <span className="font-semibold text-slate-800">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions + recent appointments */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick actions */}
        <div className="card">
          <h3 className="font-bold text-slate-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {[
              { to: '/admin/doctors', label: 'Manage Doctors',   color: 'bg-primary-50 text-primary-600' },
              { to: '/admin/staff',   label: 'Manage Staff',     color: 'bg-purple-50 text-purple-600' },
              { to: '/admin/revenue', label: 'Revenue Reports',  color: 'bg-emerald-50 text-emerald-600' },
            ].map(({ to, label, color }) => (
              <Link key={to} to={to}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                <span className={`text-sm font-medium px-3 py-1 rounded-lg ${color}`}>{label}</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary-500 transition-colors" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent appointments */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">Recent Appointments</h3>
          </div>
          {recentAppts.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              {loading ? 'Loading…' : 'No recent appointments found.'}
            </div>
          ) : (
            <div className="space-y-3">
              {recentAppts.map(a => (
                <div key={a.appointmentId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{a.patientName}</p>
                    <p className="text-xs text-slate-500">{formatDate(a.date)}</p>
                  </div>
                  <Badge status={a.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
