import { useState, useEffect } from 'react'
import { Table, Input as AntInput, message } from 'antd'
import { Search, History, FileText } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { formatDateTime } from '../../lib/utils.js'
import api from '../../services/api.js'
import { sessionHospitalParams } from '../../lib/adminHospital.js'

export default function PatientHistory() {
  const [history, setHistory] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')

  useEffect(() => {
    api.get('/api/receptionist/history', { params: sessionHospitalParams() })
      .then(({ data }) => { setHistory(data); setFiltered(data) })
      .catch(() => message.error('Failed to load history'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(history.filter(h =>
      (h.patientName ?? '').toLowerCase().includes(q) ||
      (h.diagnosis ?? '').toLowerCase().includes(q)
    ))
  }, [search, history])

  const columns = [
    {
      title: 'Patient',
      dataIndex: 'patientName',
      render: name => <span className="font-semibold text-slate-800">{name ?? '—'}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      render: v => <span className="text-sm text-slate-600">{formatDateTime(v)}</span>,
    },
    {
      title: 'Diagnosis',
      dataIndex: 'diagnosis',
      render: v => (
        <div className="flex items-start gap-1.5 max-w-xs">
          <FileText className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
          <span className="text-sm text-slate-700 line-clamp-2">{v ?? '—'}</span>
        </div>
      ),
    },
    {
      title: 'Prescription',
      dataIndex: 'prescription',
      render: v => <span className="text-sm text-slate-600 line-clamp-2 max-w-xs block">{v ?? '—'}</span>,
    },
  ]

  return (
    <div>
      <PageHeader title="Patient History" subtitle={`${history.length} history records`} />

      <div className="card mb-6">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by patient name or diagnosis…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <Table
          columns={columns}
          dataSource={filtered}
          loading={loading}
          rowKey="historyId"
          pagination={{ pageSize: 10, showSizeChanger: false }}
          locale={{ emptyText: <EmptyState icon={History} title="No history records" description="Patient history will appear here after appointments are completed." /> }}
        />
      </div>
    </div>
  )
}
