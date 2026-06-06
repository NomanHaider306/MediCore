import { useState, useEffect } from 'react'
import { CalendarDays, CheckCircle2, Clock, ArrowRight, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import StatCard from '../../components/ui/StatCard.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Badge from '../../components/ui/Badge.jsx'
import { formatDateTime } from '../../lib/utils.js'
import api from '../../services/api.js'

export default function PatientDashboard() {
  const { user } = useAuth()
  const [appts, setAppts]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.patientId) return
    api.get(`/api/patient/appointments/${user.patientId}`)
      .then(({ data }) => setAppts(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const upcoming  = appts.filter(a => a.status === 'Pending' || a.status === 'Confirmed')
  const completed = appts.filter(a => a.status === 'Completed')
  const next      = upcoming[0]

  return (
    <div>
      <PageHeader
        title={`Hello, ${user?.name ?? 'Patient'} 👋`}
        subtitle="Your health summary and upcoming appointments."
        action={
          <Link to="/patient/book" className="btn-primary">
            <CalendarDays className="w-4 h-4" /> Book Appointment
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-5 mb-8">
        <StatCard icon={CalendarDays} label="Total Appointments" value={appts.length}      color="blue" />
        <StatCard icon={Clock}        label="Upcoming"           value={upcoming.length}   color="amber" />
        <StatCard icon={CheckCircle2} label="Completed"          value={completed.length}  color="green" />
      </div>

      {/* Next appointment + history */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Next appointment card */}
        <div className="card border-2 border-primary-100 bg-gradient-to-br from-primary-50 to-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-primary-600" />
            </div>
            <h3 className="font-bold text-slate-900">Next Appointment</h3>
          </div>
          {next ? (
            <div>
              <p className="text-2xl font-bold text-primary-600 mb-1">{formatDateTime(next.date)}</p>
              <p className="text-slate-600 text-sm mb-3">Patient: <span className="font-semibold">{next.patientName}</span></p>
              <div className="flex items-center justify-between">
                <Badge status={next.status} />
                {next.notes && <p className="text-xs text-slate-400 italic">"{next.notes.slice(0, 40)}…"</p>}
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-slate-500 text-sm mb-3">No upcoming appointments.</p>
              <Link to="/patient/book" className="btn-primary text-sm">
                Book Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Health tip */}
        <div className="card bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Heart className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="font-bold text-slate-900">Health Tip</h3>
          </div>
          <p className="text-slate-600 leading-relaxed text-sm">
            Regular check-ups help detect health issues early. Schedule your annual physical today and stay ahead of potential concerns.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Stay Hydrated', 'Sleep 7-8 hrs', 'Exercise Daily', 'Eat Balanced'].map(t => (
              <span key={t} className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Recent appointments */}
      <div className="card mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900">Recent Appointments</h3>
          <Link to="/patient/appointments" className="text-primary-500 text-sm font-medium hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="text-center py-6 text-slate-400 text-sm">Loading…</div>
        ) : appts.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-sm">No appointments yet. <Link to="/patient/book" className="text-primary-500 underline">Book your first one</Link></div>
        ) : (
          <div className="space-y-3">
            {appts.slice(0, 5).map(a => (
              <div key={a.appointmentId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{formatDateTime(a.date)}</p>
                  {a.notes && <p className="text-xs text-slate-500 mt-0.5">{a.notes.slice(0, 50)}{a.notes.length > 50 ? '…' : ''}</p>}
                </div>
                <Badge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
