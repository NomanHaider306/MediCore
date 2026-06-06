import { useState, useEffect, useMemo } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Table, Skeleton, Alert, Button } from 'antd'
import { DollarSign, TrendingUp, CalendarDays, BarChart3, Receipt } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { formatDate } from '../../lib/utils.js'
import api from '../../services/api.js'
import { adminHospitalParams } from '../../lib/adminHospital.js'
import { useAuth } from '../../hooks/useAuth.js'

const PIE_COLORS = ['#0EA5E9', '#14B8A6', '#8B5CF6', '#F59E0B', '#EF4444', '#10B981']

function formatPKR(amount) {
  return `PKR ${Number(amount ?? 0).toLocaleString('en-PK')}`
}

function formatHour(hour) {
  if (hour === 0) return '12 AM'
  if (hour === 12) return '12 PM'
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`
}

function getPeakBarColor(count, max) {
  if (max === 0) return '#BAE6FD'
  const ratio = count / max
  if (ratio >= 0.66) return '#0284C7'
  if (ratio >= 0.33) return '#38BDF8'
  return '#BAE6FD'
}

export default function RevenueReport() {
  const [analytics, setAnalytics] = useState(null)
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    setError(false)
    try {
      const params = adminHospitalParams()
      const [analyticsRes, revenueRes] = await Promise.all([
        api.get('/api/admin/analytics', { params }),
        api.get('/api/admin/revenue', { params }),
      ])
      setAnalytics(analyticsRes.data)
      setRecords(revenueRes.data)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  const thisMonthRevenue = useMemo(() => {
    if (!analytics?.dailyRevenue) return 0
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    return analytics.dailyRevenue.reduce((sum, item) => {
      const parsed = new Date(`${item.day} ${currentYear}`)
      if (parsed.getMonth() === currentMonth) return sum + (item.total ?? 0)
      return sum
    }, 0)
  }, [analytics])

  const peakMax = useMemo(() => {
    if (!analytics?.peakHours?.length) return 0
    return Math.max(...analytics.peakHours.map(h => h.count))
  }, [analytics])

  const peakChartData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, count: 0, label: formatHour(hour) }))
    analytics?.peakHours?.forEach(({ hour, count }) => {
      if (hours[hour]) hours[hour].count = count
    })
    return hours.map(h => ({ ...h, fill: getPeakBarColor(h.count, peakMax) }))
  }, [analytics, peakMax])

  const specialtyTotal = useMemo(() => {
    if (!analytics?.bySpecialty?.length) return 0
    return analytics.bySpecialty.reduce((s, i) => s + (i.total ?? 0), 0)
  }, [analytics])

  const columns = [
    { title: '#', dataIndex: 'revenueId', width: 60, render: v => <span className="text-slate-400 text-xs">#{v}</span> },
    { title: 'Appointment', dataIndex: 'appointmentId', render: v => <span className="text-sm text-slate-700">Appt #{v}</span> },
    { title: 'Patient', dataIndex: 'patientName', render: v => <span className="text-sm text-slate-700">{v}</span> },
    { title: 'Doctor', dataIndex: 'doctorName', render: v => <span className="text-sm text-slate-600">{v}</span> },
    { title: 'Date', dataIndex: 'date', render: v => <span className="text-sm text-slate-600">{formatDate(v)}</span> },
    { title: 'Amount', dataIndex: 'amount', render: v => <span className="font-semibold text-sky-600">{formatPKR(v)}</span>, align: 'right' },
  ]

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Revenue Intelligence"
          subtitle={user?.hospitalName ? `${user.hospitalName} — hospital revenue only` : 'Analytics dashboard and transaction history'}
        />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} active paragraph={{ rows: 2 }} />)}
        </div>
        <div className="grid lg:grid-cols-5 gap-6 mb-6">
          <Skeleton active className="lg:col-span-3" paragraph={{ rows: 8 }} />
          <Skeleton active className="lg:col-span-2" paragraph={{ rows: 8 }} />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <PageHeader
          title="Revenue Intelligence"
          subtitle={user?.hospitalName ? `${user.hospitalName} — hospital revenue only` : 'Analytics dashboard and transaction history'}
        />
        <Alert
          type="error"
          message="Failed to load revenue analytics"
          action={<Button size="small" onClick={fetchData}>Retry</Button>}
          showIcon
        />
      </div>
    )
  }

  const summary = analytics?.summary ?? {}

  return (
    <div>
      <PageHeader title="Revenue Intelligence" subtitle="Analytics dashboard and transaction history" />

      {/* Summary bar */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {[
          { icon: TrendingUp, label: 'Total Revenue', value: formatPKR(summary.totalRevenue), color: 'text-sky-600' },
          { icon: DollarSign, label: "This Month's Revenue", value: formatPKR(thisMonthRevenue), color: 'text-teal-600' },
          { icon: CalendarDays, label: 'Total Appointments', value: (summary.totalTx ?? 0).toLocaleString('en-PK'), color: 'text-slate-800' },
          { icon: Receipt, label: 'Avg. Per Appointment', value: formatPKR(summary.avgPerAppointment), color: 'text-slate-800' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
                <Icon className="w-5 h-5 text-sky-500" />
              </div>
              <p className="text-sm text-slate-500 font-medium">{label}</p>
            </div>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Main charts grid */}
      <div className="grid lg:grid-cols-5 gap-6 mb-6">
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-800 mb-1">Daily Revenue Trend</h3>
          <p className="text-xs text-slate-400 mb-4">Last 30 days</p>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={analytics?.dailyRevenue ?? []} margin={{ left: 0, right: 10 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#BAE6FD" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#BAE6FD" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                content={({ active, payload }) => active && payload?.length ? (
                  <div className="bg-white border border-slate-100 rounded-lg shadow-sm px-3 py-2 text-sm">
                    <p className="text-slate-500">{payload[0].payload.day}</p>
                    <p className="font-semibold text-sky-600">{formatPKR(payload[0].value)}</p>
                  </div>
                ) : null}
              />
              <Area type="monotone" dataKey="total" stroke="#0EA5E9" fill="url(#colorRevenue)" isAnimationActive />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-800 mb-1">Revenue by Specialty</h3>
          <p className="text-xs text-slate-400 mb-4">Share of total revenue</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={analytics?.bySpecialty ?? []}
                dataKey="total"
                nameKey="specialty"
                cx="50%"
                cy="50%"
                outerRadius={80}
                isAnimationActive
              >
                {(analytics?.bySpecialty ?? []).map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={v => formatPKR(v)} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1">
            {(analytics?.bySpecialty ?? []).map((item, i) => (
              <div key={item.specialty} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {item.specialty}
                </span>
                <span className="text-slate-500">
                  {specialtyTotal ? `${((item.total / specialtyTotal) * 100).toFixed(1)}%` : '0%'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full width charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-800 mb-1">Top 5 Doctors</h3>
          <p className="text-xs text-slate-400 mb-4">By total revenue generated</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics?.topDoctors ?? []} layout="vertical" margin={{ left: 20, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => formatPKR(v)} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => formatPKR(v)} />
              <Bar dataKey="total" fill="#0EA5E9" radius={[0, 4, 4, 0]} isAnimationActive />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-800 mb-1">Busiest Hours</h3>
          <p className="text-xs text-slate-400 mb-4">When patients book most</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={peakChartData} margin={{ left: -10, right: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#94A3B8' }} axisLine={false} tickLine={false} interval={2} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive>
                {peakChartData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary-500" />
          <h3 className="font-semibold text-slate-800">Recent Transactions</h3>
        </div>
        <Table
          columns={columns}
          dataSource={records}
          rowKey="revenueId"
          pagination={{ pageSize: 10, showSizeChanger: false }}
          scroll={{ x: true }}
          locale={{ emptyText: 'No revenue transactions recorded yet.' }}
        />
      </div>
    </div>
  )
}
