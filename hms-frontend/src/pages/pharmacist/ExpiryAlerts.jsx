import { useState, useEffect, useMemo } from 'react'
import { Table, Select, Popconfirm, message, Skeleton } from 'antd'
import { AlertTriangle, CheckCircle2, CalendarClock } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { formatCurrency } from '../../lib/utils.js'
import api from '../../services/api.js'
import { sessionHospitalParams } from '../../lib/adminHospital.js'

const FILTER_OPTIONS = [
  { label: 'Next 30 days', value: 30 },
  { label: 'Next 15 days', value: 15 },
  { label: 'Next 7 days', value: 7 },
  { label: 'Already expired', value: 'expired' },
]

function formatExpiryDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

function daysUntilExpiry(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(dateStr)
  expiry.setHours(0, 0, 0, 0)
  return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
}

function getStatusBadge(dateStr) {
  const days = daysUntilExpiry(dateStr)
  if (days < 0) return { label: 'Expired', className: 'bg-red-100 text-red-700' }
  if (days <= 7) return { label: 'Critical', className: 'bg-orange-100 text-orange-700' }
  return { label: 'Warning', className: 'bg-amber-100 text-amber-700' }
}

export default function ExpiryAlerts() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState(30)

  useEffect(() => { fetchAlerts(filter) }, [filter])

  async function fetchAlerts(daysFilter) {
    setLoading(true)
    try {
      const params = {
        ...sessionHospitalParams(),
        ...(daysFilter === 'expired' ? { expiredOnly: true } : { days: daysFilter }),
      }
      const { data } = await api.get('/api/pharmacist/expiry-alerts', { params })
      setAlerts(data)
    } catch {
      message.error('Failed to load expiry alerts')
    } finally {
      setLoading(false)
    }
  }

  async function handleRemove(id) {
    try {
      await api.delete(`/api/pharmacist/medicine/${id}`, { params: sessionHospitalParams() })
      message.success('Medicine removed')
      fetchAlerts(filter)
    } catch {
      message.error('Failed to remove medicine')
    }
  }

  const stats = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    let expired = 0
    let thisWeek = 0
    let thisMonth = 0
    alerts.forEach(m => {
      const days = daysUntilExpiry(m.expiryDate)
      if (days < 0) expired++
      else if (days <= 7) thisWeek++
      else if (days <= 30) thisMonth++
    })
    return { expired, thisWeek, thisMonth }
  }, [alerts])

  const columns = [
    {
      title: 'Medicine Name',
      dataIndex: 'name',
      render: name => <span className="font-semibold text-slate-800">{name}</span>,
    },
    {
      title: 'Quantity in Stock',
      dataIndex: 'quantity',
      render: v => <span className="text-slate-600">{v} units</span>,
    },
    {
      title: 'Price',
      dataIndex: 'price',
      render: v => <span className="font-medium text-slate-700">{formatCurrency(v)}</span>,
    },
    {
      title: 'Expiry Date',
      dataIndex: 'expiryDate',
      sorter: (a, b) => new Date(a.expiryDate) - new Date(b.expiryDate),
      defaultSortOrder: 'ascend',
      render: v => {
        const expired = daysUntilExpiry(v) < 0
        return (
          <span className={`text-sm ${expired ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
            {formatExpiryDate(v)}
          </span>
        )
      },
    },
    {
      title: 'Status',
      dataIndex: 'expiryDate',
      render: v => {
        const { label, className } = getStatusBadge(v)
        return (
          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
            {label}
          </span>
        )
      },
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, r) => (
        <Popconfirm
          title="Remove this medicine from inventory?"
          okText="Remove"
          okButtonProps={{ danger: true }}
          onConfirm={() => handleRemove(r.medicineId)}
        >
          <button className="px-3 py-1 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:border-red-300 hover:text-red-600 transition-all duration-200">
            Remove
          </button>
        </Popconfirm>
      ),
    },
  ]

  if (loading && alerts.length === 0) {
    return (
      <div>
        <PageHeader title="Medicine Expiry Alerts" subtitle="Medicines expiring within 30 days or already expired" />
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Medicine Expiry Alerts"
        subtitle="Medicines expiring within 30 days or already expired"
        action={
          <Select
            value={filter}
            onChange={setFilter}
            options={FILTER_OPTIONS}
            className="w-44"
          />
        }
      />

      <div className="grid sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-red-50 rounded-xl border border-red-100 shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-red-600 font-medium">Already Expired</p>
            <p className="text-3xl font-bold text-red-700">{stats.expired}</p>
          </div>
        </div>
        <div className="bg-amber-50 rounded-xl border border-amber-100 shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
            <CalendarClock className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <p className="text-sm text-amber-600 font-medium">Expiring this week</p>
            <p className="text-3xl font-bold text-amber-700">{stats.thisWeek}</p>
          </div>
        </div>
        <div className="bg-sky-50 rounded-xl border border-sky-100 shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-sky-100 flex items-center justify-center">
            <CalendarClock className="w-6 h-6 text-sky-600" />
          </div>
          <div>
            <p className="text-sm text-sky-600 font-medium">Expiring this month</p>
            <p className="text-3xl font-bold text-sky-700">{stats.thisMonth}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-0 overflow-hidden">
        {!loading && alerts.length === 0 ? (
          <div className="py-16 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-lg font-semibold text-slate-700">All medicines are within safe expiry dates. Great job!</p>
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={alerts}
            loading={loading}
            rowKey="medicineId"
            pagination={{ pageSize: 10, showSizeChanger: false }}
            scroll={{ x: true }}
          />
        )}
      </div>
    </div>
  )
}
