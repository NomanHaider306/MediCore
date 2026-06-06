import { useState, useEffect } from 'react'
import { CalendarDays, CheckCircle2, Clock, Users, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { useSignalR } from '../../hooks/useSignalR.js'
import StatCard from '../../components/ui/StatCard.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Badge from '../../components/ui/Badge.jsx'
import { formatDateTime } from '../../lib/utils.js'
import api from '../../services/api.js'
import { sessionHospitalParams } from '../../lib/adminHospital.js'

export default function ReceptionistDashboard() {
  const { user } = useAuth()
  const { isConnected, lastUpdate } = useSignalR('receptionist')
  const [appts, setAppts] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatedIds, setUpdatedIds] = useState(new Set())

  useEffect(() => {
    api.get('/api/receptionist/appointments', { params: sessionHospitalParams() })
      .then(({ data }) => setAppts(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!lastUpdate) return
    setAppts(prev =>
      prev.map(apt =>
        apt.appointmentId === lastUpdate.appointmentId
          ? { ...apt, status: lastUpdate.status }
          : apt
      )
    )
    setUpdatedIds(prev => new Set([...prev, lastUpdate.appointmentId]))
    const timer = setTimeout(() => {
      setUpdatedIds(prev => {
        const next = new Set(prev)
        next.delete(lastUpdate.appointmentId)
        return next
      })
    }, 2000)
    return () => clearTimeout(timer)
  }, [lastUpdate])

  const today = appts.filter(a => new Date(a.date).toDateString() === new Date().toDateString())
  const pending = appts.filter(a => a.status === 'Pending').length
  const complete = appts.filter(a => a.status === 'Completed').length

  return (
    <div>
      <PageHeader
        title={`Reception Desk, ${user?.name ?? 'Receptionist'} 👋`}
        subtitle="Manage patient appointments and flow."
        action={
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-slate-300'}`} />
              <span className="text-xs text-slate-400">
                {isConnected ? 'Live' : 'Connecting...'}
              </span>
            </div>
            <Link to="/receptionist/appointments" className="btn-primary">
              <CalendarDays className="w-4 h-4" /> Manage Appointments
            </Link>
          </div>
        }
      />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard icon={CalendarDays} label="Total Appointments" value={appts.length} color="blue" />
        <StatCard icon={Users} label="Today's Patients" value={today.length} color="teal" />
        <StatCard icon={Clock} label="Pending" value={pending} color="amber" />
        <StatCard icon={CheckCircle2} label="Completed" value={complete} color="green" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">Today's Schedule</h3>
            <span className="badge-blue">{today.length} patients</span>
          </div>
          {loading ? (
            <div className="text-center py-6 text-slate-400 text-sm">Loading schedule…</div>
          ) : today.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-sm">No appointments scheduled for today.</div>
          ) : (
            <div className="space-y-3">
              {today.map(a => (
                <div
                  key={a.appointmentId}
                  className={`flex items-center justify-between p-3 rounded-xl bg-slate-50 transition-colors duration-1000 ${
                    updatedIds.has(a.appointmentId) ? 'bg-sky-50 ring-1 ring-sky-200' : ''
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{a.patientName}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(a.date)}</p>
                  </div>
                  <Badge status={a.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="font-bold text-slate-900 mb-4">Quick Access</h3>
          <div className="space-y-3">
            {[
              { to: '/receptionist/appointments', icon: CalendarDays, label: 'Manage All Appointments', color: 'text-primary-500 bg-primary-50' },
              { to: '/receptionist/history', icon: Users, label: 'Patient History', color: 'text-teal-500 bg-teal-50' },
            ].map(({ to, icon: Icon, label, color }) => (
              <Link key={to} to={to}
                className="flex items-center justify-between p-4 rounded-xl border border-border hover:border-primary-200 hover:bg-primary-50/30 transition-all group">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-slate-700 text-sm">{label}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary-500 transition-colors" />
              </Link>
            ))}
          </div>

          <div className="mt-6">
            <h4 className="font-semibold text-slate-700 text-sm mb-3">Upcoming this week</h4>
            {appts.filter(a => {
              const d = new Date(a.date)
              const now = new Date()
              const nextWeek = new Date()
              nextWeek.setDate(now.getDate() + 7)
              return d > now && d < nextWeek && a.status !== 'Cancelled'
            }).slice(0, 3).map(a => (
              <div
                key={a.appointmentId}
                className={`flex items-center justify-between py-2 border-b border-border last:border-0 transition-colors duration-1000 ${
                  updatedIds.has(a.appointmentId) ? 'bg-sky-50' : ''
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{a.patientName}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(a.date)}</p>
                </div>
                <Badge status={a.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
