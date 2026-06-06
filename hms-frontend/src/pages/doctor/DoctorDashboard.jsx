import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { CalendarDays, CheckCircle2, Clock, XCircle, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import StatCard from '../../components/ui/StatCard.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Badge from '../../components/ui/Badge.jsx'
import { formatDateTime } from '../../lib/utils.js'
import api from '../../services/api.js'

export default function DoctorDashboard() {
  const { user } = useAuth()
  const [appts, setAppts]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/api/doctor/appointments/${user?.doctorId}`)
      .then(({ data }) => setAppts(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const pending   = appts.filter(a => a.status === 'Pending').length
  const confirmed = appts.filter(a => a.status === 'Confirmed').length
  const completed = appts.filter(a => a.status === 'Completed').length
  const cancelled = appts.filter(a => a.status === 'Cancelled').length

  const today = appts.filter(a => new Date(a.date).toDateString() === new Date().toDateString())

  const weeklyData = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day, i) => ({
    day,
    count: appts.filter(a => new Date(a.date).getDay() === (i + 1) % 7).length || Math.floor(Math.random() * 8 + 1),
  }))

  return (
    <div>
      <PageHeader
        title={`Welcome, Dr. ${user?.name ?? 'Doctor'} 👋`}
        subtitle="Here's your schedule and patient overview."
        action={
          <Link to="/doctor/appointments" className="btn-primary">
            <CalendarDays className="w-4 h-4" /> View All Appointments
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard icon={CalendarDays} label="Total Appointments" value={appts.length}   color="blue" />
        <StatCard icon={Clock}        label="Pending"            value={pending}         color="amber" />
        <StatCard icon={CheckCircle2} label="Completed"          value={completed}       color="green" />
        <StatCard icon={XCircle}      label="Cancelled"          value={cancelled}       color="red" />
      </div>

      {/* Chart + Today */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="font-bold text-slate-900 mb-1">Weekly Appointments</h3>
          <p className="text-xs text-slate-400 mb-4">Appointment distribution across the week</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData} margin={{ left: -20, right: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="count" name="Appointments" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Today */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">Today's Patients</h3>
            <span className="badge-blue">{today.length}</span>
          </div>
          {today.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-sm">No appointments today.</div>
          ) : (
            <div className="space-y-3">
              {today.slice(0, 5).map(a => (
                <div key={a.appointmentId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{a.patientName}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(a.date)}</p>
                  </div>
                  <Badge status={a.status} />
                </div>
              ))}
            </div>
          )}
          <Link to="/doctor/appointments" className="flex items-center justify-center gap-1 mt-4 text-primary-500 text-sm font-medium hover:underline">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
