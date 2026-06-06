import { useState, useEffect } from 'react'
import { Table, Select, Modal, Input, message } from 'antd'
import { CalendarDays, FileText } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import PrescriptionModal from '../../components/PrescriptionModal.jsx'
import { formatDateTime, formatCurrency } from '../../lib/utils.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useSignalR } from '../../hooks/useSignalR.js'
import api from '../../services/api.js'

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled']

function LiveIndicator({ isConnected }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-slate-300'}`} />
      <span className="text-xs text-slate-400">
        {isConnected ? 'Live' : 'Connecting...'}
      </span>
    </div>
  )
}

export default function DoctorAppointments() {
  const { user } = useAuth()
  const groupName = user?.doctorId ? `doctor-${user.doctorId}` : null
  const { isConnected, lastUpdate } = useSignalR(groupName)

  const [appts, setAppts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [notesModal, setNotesModal] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [saving, setSaving] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [showPrescription, setShowPrescription] = useState(false)
  const [updatedIds, setUpdatedIds] = useState(new Set())

  useEffect(() => { fetchAppts() }, [user])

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

  async function fetchAppts() {
    if (!user?.doctorId) return
    setLoading(true)
    try {
      const { data } = await api.get(`/api/doctor/appointments/${user.doctorId}`)
      setAppts(data)
    } catch { message.error('Failed to load appointments') }
    finally { setLoading(false) }
  }

  async function updateStatus(id, status) {
    try {
      await api.put('/api/doctor/appointment/status', {
        appointmentId: id,
        doctorId: user.doctorId,
        status,
      })
      message.success('Status updated')
      setAppts(prev => prev.map(a => a.appointmentId === id ? { ...a, status } : a))
    } catch { message.error('Failed to update status') }
  }

  async function saveNotes() {
    setSaving(true)
    try {
      await api.put(`/api/doctor/appointment/${notesModal.appointmentId}/notes`, { notes: noteText })
      message.success('Notes saved')
      setNotesModal(null)
      fetchAppts()
    } catch { message.error('Failed to save notes') }
    finally { setSaving(false) }
  }

  const filtered = filter === 'All' ? appts : appts.filter(a => a.status === filter)

  const columns = [
    {
      title: 'Patient',
      dataIndex: 'patientName',
      render: name => <span className="font-semibold text-slate-800 text-sm">{name}</span>,
    },
    {
      title: 'Date & Time',
      dataIndex: 'date',
      render: v => <span className="text-sm text-slate-600">{formatDateTime(v)}</span>,
    },
    {
      title: 'Fee',
      dataIndex: 'fee',
      render: v => <span className="font-medium text-emerald-600">{formatCurrency(v)}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status, r) => (
        <Select
          value={status}
          size="small"
          onChange={val => updateStatus(r.appointmentId, val)}
          options={STATUS_OPTIONS.map(s => ({ label: s, value: s }))}
          className="w-32"
        />
      ),
    },
    {
      title: 'Notes',
      key: 'notes',
      render: (_, r) => (
        <button
          onClick={() => { setNotesModal(r); setNoteText(r.notes ?? '') }}
          className="flex items-center gap-1.5 text-xs text-primary-500 hover:text-primary-700 font-medium"
        >
          <FileText className="w-3.5 h-3.5" />
          {r.notes ? 'Edit' : 'Add'} Notes
        </button>
      ),
    },
    {
      title: 'Prescription',
      key: 'prescription',
      render: (_, r) => (
        r.status === 'Completed' && r.notes ? (
          <button
            onClick={() => { setSelectedAppointment(r); setShowPrescription(true) }}
            className="flex items-center gap-1.5 text-xs text-teal-600 hover:text-teal-800 font-medium px-2 py-1 rounded-lg border border-teal-200 hover:bg-teal-50 transition-all duration-200"
          >
            <FileText className="w-3.5 h-3.5" />
            Prescription
          </button>
        ) : null
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="My Appointments"
        subtitle={`${appts.length} total appointments`}
        action={<LiveIndicator isConnected={isConnected} />}
      />

      <div className="card mb-6 flex flex-wrap gap-2">
        {['All', ...STATUS_OPTIONS].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              filter === s
                ? 'bg-primary-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}>
            {s}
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
          scroll={{ x: true }}
          rowClassName={(record) =>
            updatedIds.has(record.appointmentId) ? 'bg-sky-50 transition-colors duration-1000' : ''
          }
          locale={{ emptyText: <EmptyState icon={CalendarDays} title="No appointments" description="Your appointments will appear here." /> }}
        />
      </div>

      <Modal
        title={<span className="font-bold text-slate-900">Appointment Notes</span>}
        open={!!notesModal}
        onCancel={() => setNotesModal(null)}
        footer={null}
      >
        <div className="mt-4 space-y-4">
          <p className="text-sm text-slate-500">Patient: <span className="font-semibold text-slate-700">{notesModal?.patientName}</span></p>
          <div>
            <label className="label">Notes / Diagnosis</label>
            <Input.TextArea rows={5} value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Enter diagnosis, prescription, follow-up notes…" />
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setNotesModal(null)} className="btn-ghost">Cancel</button>
            <button onClick={saveNotes} disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save Notes'}</button>
          </div>
        </div>
      </Modal>

      <PrescriptionModal
        visible={showPrescription}
        onClose={() => { setShowPrescription(false); setSelectedAppointment(null) }}
        appointment={selectedAppointment}
        doctor={{ name: user?.name, specialty: user?.specialty }}
      />
    </div>
  )
}
