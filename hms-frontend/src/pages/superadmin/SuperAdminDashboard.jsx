import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Line, Doughnut, Bar } from 'react-chartjs-2'
import { Table, Skeleton } from 'antd'
import { Building2, Stethoscope, Users, TrendingUp } from 'lucide-react'
import { getPlatformAnalytics } from '../../services/api.js'
import { formatPKR, statusBadgeClass } from '../../lib/superAdminUtils.js'

const PIE_COLORS = ['#0EA5E9', '#14B8A6', '#8B5CF6', '#F59E0B']

export default function SuperAdminDashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPlatformAnalytics()
      .then(({ data: d }) => setData(d))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton active paragraph={{ rows: 2 }} />
        <div className="grid grid-cols-4 gap-5">{[1,2,3,4].map(i => <Skeleton key={i} active />)}</div>
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  const lineData = {
    labels: data?.appointmentsByMonth?.map(m => m.month) ?? [],
    datasets: [{
      label: 'Appointments',
      data: data?.appointmentsByMonth?.map(m => m.count) ?? [],
      borderColor: '#0EA5E9',
      backgroundColor: 'rgba(14,165,233,0.15)',
      fill: true,
      tension: 0.4,
    }],
  }

  const doughnutData = {
    labels: data?.hospitalsByType?.map(t => t.type) ?? [],
    datasets: [{
      data: data?.hospitalsByType?.map(t => t.count) ?? [],
      backgroundColor: PIE_COLORS,
      borderWidth: 0,
    }],
  }

  const revenueBarData = {
    labels: data?.revenueByHospital?.map(h => h.hospitalName) ?? [],
    datasets: [{
      label: 'Revenue',
      data: data?.revenueByHospital?.map(h => h.revenue) ?? [],
      backgroundColor: '#0EA5E9',
      borderRadius: 6,
    }],
  }

  const cityBarData = {
    labels: data?.hospitalsByCity?.map(c => c.city) ?? [],
    datasets: [{
      data: data?.hospitalsByCity?.map(c => c.count) ?? [],
      backgroundColor: '#14B8A6',
      borderRadius: 6,
    }],
  }

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: '#F1F5F9' }, border: { display: false } },
      y: { grid: { color: '#F1F5F9' }, border: { display: false } },
    },
  }

  const kpis = [
    { icon: Building2, label: 'Total Hospitals', value: data?.totalHospitals, sub: `Active: ${data?.activeHospitals}`, bg: 'bg-sky-100', color: 'text-sky-600' },
    { icon: Stethoscope, label: 'Total Doctors', value: data?.totalDoctors, sub: 'Across all hospitals', bg: 'bg-teal-100', color: 'text-teal-600' },
    { icon: Users, label: 'Total Patients', value: data?.totalPatients, sub: 'Registered patients', bg: 'bg-violet-100', color: 'text-violet-600' },
    { icon: TrendingUp, label: 'Platform Revenue', value: formatPKR(data?.totalRevenue), sub: 'All time', bg: 'bg-amber-100', color: 'text-amber-600' },
  ]

  const tableCols = [
    {
      title: 'Hospital',
      dataIndex: 'hospitalName',
      render: (v, r) => (
        <button onClick={() => navigate(`/superadmin/hospitals/${r.hospitalId}`)}
          className="font-semibold text-sky-600 hover:underline">{v}</button>
      ),
    },
    { title: 'City', dataIndex: 'city' },
    { title: 'Doctors', dataIndex: 'doctorCount', align: 'right' },
    { title: 'Patients', dataIndex: 'patientCount', align: 'right' },
    { title: 'Appointments', dataIndex: 'appointmentCount', align: 'right' },
    {
      title: 'Revenue',
      dataIndex: 'totalRevenue',
      align: 'right',
      defaultSortOrder: 'descend',
      sorter: (a, b) => a.totalRevenue - b.totalRevenue,
      render: v => <span className="font-semibold text-sky-600">{formatPKR(v)}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: s => (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClass(s)}`}>{s}</span>
      ),
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Platform Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of all hospitals on MediCore</p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpis.map(({ icon: Icon, label, value, sub, bg, color }) => (
          <div key={label} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
            <div className={`${bg} ${color} rounded-xl p-3 w-fit mb-4`}>
              <Icon className="w-6 h-6" />
            </div>
            <p className="text-3xl font-bold text-slate-800">{value ?? 0}</p>
            <p className="text-sm font-medium text-slate-600 mt-1">{label}</p>
            <p className="text-xs text-slate-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-semibold text-slate-800">Platform Activity</h3>
          <p className="text-xs text-slate-400 mb-4">Total appointments across all hospitals</p>
          <div className="h-[280px]">
            <Line data={lineData} options={chartOpts} />
          </div>
        </div>
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 relative">
          <h3 className="font-semibold text-slate-800">Hospitals by Type</h3>
          <div className="h-[220px] relative">
            <Doughnut data={doughnutData} options={{ ...chartOpts, cutout: '65%', plugins: { legend: { display: false } } }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-slate-800">{data?.totalHospitals}</span>
              <span className="text-xs text-slate-400">Hospitals</span>
            </div>
          </div>
          <div className="mt-2 space-y-1">
            {(data?.hospitalsByType ?? []).map((t, i) => (
              <div key={t.type} className="flex justify-between text-xs text-slate-600">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {t.type}
                </span>
                <span>{t.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-semibold text-slate-800 mb-1">Top Hospitals by Revenue</h3>
          <div className="h-[240px]">
            <Bar data={revenueBarData} options={{ ...chartOpts, indexAxis: 'y' }} />
          </div>
        </div>
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-semibold text-slate-800 mb-1">Geographic Distribution</h3>
          <div className="h-[240px]">
            <Bar data={cityBarData} options={chartOpts} />
          </div>
        </div>
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-800">Recent Requests</h3>
            <Link to="/superadmin/requests" className="text-xs text-sky-600 hover:underline">View all →</Link>
          </div>
          <div className="space-y-3">
            {(data?.recentRequests ?? []).map(r => (
              <button key={r.requestId} onClick={() => navigate('/superadmin/requests')}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{r.hospitalName}</p>
                    <p className="text-xs text-slate-500">{r.city} · {r.requesterName}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${statusBadgeClass(r.status)}`}>{r.status}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{r.daysAgo} days ago</p>
              </button>
            ))}
            {!data?.recentRequests?.length && (
              <p className="text-sm text-slate-400 text-center py-6">No requests yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">All Hospitals</h3>
        <Table
          columns={tableCols}
          dataSource={data?.hospitalStats ?? []}
          rowKey="hospitalId"
          pagination={{ pageSize: 10 }}
          scroll={{ x: true }}
        />
      </div>
    </div>
  )
}
