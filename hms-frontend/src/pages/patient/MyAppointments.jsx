import { useState, useEffect } from 'react'
import { Table, Modal, message } from 'antd'
import { CalendarDays, Trash2, FileText } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Badge from '../../components/ui/Badge.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { formatDateTime, formatCurrency } from '../../lib/utils.js'
import { useAuth } from '../../hooks/useAuth.js'
import { Link } from 'react-router-dom'
import api from '../../services/api.js'

export default function MyAppointments() {
  const { user }  = useAuth()
  const [appts, setAppts]   = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('All')

  useEffect(() => {
    if (!user?.patientId) return
    setLoading(true)
    api.get(`/api/patient/appointments/${user.patientId}`)
      .then(({ data }) => setAppts(data))
      .catch(() => message.error('Failed to load appointments'))
      .finally(() => setLoading(false))
  }, [user])

  async function cancelAppt(id) {
    try {
      await api.put(`/api/patient/cancel/${id}/${user.patientId}`)
      message.success('Appointment cancelled')
      setAppts(prev => prev.map(a => a.appointmentId === id ? { ...a, status: 'Cancelled' } : a))

    } catch { message.error('Failed to cancel') }
  }

  const statuses = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled']
  const filtered = filter === 'All' ? appts : appts.filter(a => a.status === filter)

  const columns = [
    {
      title: 'Date & Time',
      dataIndex: 'date',
      render: v => <span className="text-sm font-medium text-slate-700">{formatDateTime(v)}</span>,
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      render: v => v ? (
        <div className="flex items-start gap-1.5 max-w-xs">
          <FileText className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
          <span className="text-xs text-slate-600 line-clamp-2">{v}</span>
        </div>
      ) : <span className="text-slate-300 text-xs">—</span>,
    },
    {
      title: 'Fee',
      dataIndex: 'fee',
      render: v => <span className="font-semibold text-emerald-600">{formatCurrency(v)}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: status => <Badge status={status} />,
    },
    {
      title: '',
      key: 'action',
      render: (_, r) => r.status === 'Pending' || r.status === 'Confirmed' ? (
        <button
          onClick={() => Modal.confirm({
            title: 'Cancel Appointment',
            content: 'Are you sure you want to cancel this appointment?',
            okText: 'Cancel Appointment',
            okButtonProps: { danger: true },
            onOk: () => cancelAppt(r.appointmentId),
          })}
          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ) : null,
    },
  ]

  return (
    <div>
      <PageHeader
        title="My Appointments"
        subtitle={`${appts.length} total appointment${appts.length !== 1 ? 's' : ''}`}
        action={
          <Link to="/patient/book" className="btn-primary">
            <CalendarDays className="w-4 h-4" /> Book New
          </Link>
        }
      />

      {/* Filter pills */}
      <div className="card mb-6 flex flex-wrap gap-2">
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              filter === s
                ? 'bg-primary-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}>
            {s}
            <span className="ml-1.5 text-xs opacity-70">
              {s === 'All' ? appts.length : appts.filter(a => a.status === s).length}
            </span>
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        <Table
          columns={columns}
          dataSource={filtered}
          loading={loading}
          rowKey="appointmentId"
          pagination={{ pageSize: 10, showSizeChanger: false }}
          locale={{
            emptyText: (
              <EmptyState
                icon={CalendarDays}
                title="No appointments"
                description="You haven't booked any appointments yet."
                action={<Link to="/patient/book" className="btn-primary">Book Now</Link>}
              />
            ),
          }}
        />
      </div>
    </div>
  )
}
