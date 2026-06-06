import { useState, useEffect } from 'react'
import { Table, Select, Modal, Form, Input, DatePicker, message } from 'antd'
import { Plus, CalendarDays, DollarSign } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Badge from '../../components/ui/Badge.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { formatDateTime, formatCurrency } from '../../lib/utils.js'
import api from '../../services/api.js'
import { getSessionHospitalId, sessionHospitalParams } from '../../lib/adminHospital.js'
import dayjs from 'dayjs'

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled']

export default function ManageAppointments() {
  const [appts, setAppts]           = useState([])
  const [filtered, setFiltered]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [filter, setFilter]         = useState('All')
  const [open, setOpen]             = useState(false)
  const [doctors, setDoctors]       = useState([])
  const [selectedFee, setSelectedFee] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => { fetchAll() }, [])
  useEffect(() => {
    setFiltered(filter === 'All' ? appts : appts.filter(a => a.status === filter))
  }, [filter, appts])

  async function fetchAll() {
    setLoading(true)
    try {
      const params = sessionHospitalParams()
      const [apptRes, docRes] = await Promise.allSettled([
        api.get('/api/receptionist/appointments', { params }),
        api.get('/api/receptionist/doctors', { params }),
      ])
      if (apptRes.status === 'fulfilled') setAppts(apptRes.value.data)
      if (docRes.status === 'fulfilled') setDoctors(docRes.value.data)
    } finally { setLoading(false) }
  }

  async function updateStatus(id, status) {
    try {
      await api.put(`/api/receptionist/appointment/${id}/status`, { status })
      message.success('Status updated')
      fetchAll()
    } catch { message.error('Update failed') }
  }

  function handleDoctorChange(doctorId) {
    const doc = doctors.find(d => d.doctorId === doctorId)
    setSelectedFee(doc?.consultationFee ?? null)
  }

  async function handleCreate(values) {
    setSubmitting(true)
    try {
      // fee is automatically fetched by the backend from doctor — only send required fields
      const hospitalId = getSessionHospitalId()
      if (!hospitalId) { message.error('Hospital not found. Please log in again.'); return }
      await api.post('/api/receptionist/appointment', {
        doctorId:    values.doctorId,
        patientId:   0,
        patientName: values.patientName,
        date:        values.date?.toISOString(),
        notes:       values.notes || null,
        hospitalId,
      })
      message.success('Appointment created')
      form.resetFields()
      setSelectedFee(null)
      setOpen(false)
      fetchAll()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to create appointment')
    } finally { setSubmitting(false) }
  }

  const columns = [
    {
      title: 'Patient',
      dataIndex: 'patientName',
      render: name => <span className="font-semibold text-slate-800">{name}</span>,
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
      dataIndex: 'notes',
      render: v => <span className="text-xs text-slate-500 max-w-xs block truncate">{v || '—'}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Manage Appointments"
        subtitle={`${appts.length} total appointments`}
        action={
          <button onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> New Appointment
          </button>
        }
      />

      <div className="card mb-6 flex flex-wrap gap-2">
        {['All', ...STATUS_OPTIONS].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              filter === s ? 'bg-primary-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
          locale={{ emptyText: <EmptyState icon={CalendarDays} title="No appointments" description="Create one using the button above." /> }}
        />
      </div>

      <Modal
        title={<span className="font-bold text-slate-900">New Appointment</span>}
        open={open}
        onCancel={() => { setOpen(false); form.resetFields() }}
        footer={null}
        width={520}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} className="mt-4">
          <Form.Item name="patientName" label="Patient Name" rules={[{ required: true }]}>
            <Input className="input" placeholder="John Doe" />
          </Form.Item>
          <Form.Item name="doctorId" label="Doctor" rules={[{ required: true }]}>
            <Select
              placeholder="Select doctor"
              onChange={handleDoctorChange}
              options={doctors.map(d => ({
                value: d.doctorId,
                label: `Dr. ${d.name} — ${d.specialty} ($${d.consultationFee})`
              }))}
            />
          </Form.Item>
          {selectedFee !== null && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-sm text-emerald-700">
              <DollarSign size={15} />
              <span>Consultation fee: <strong>${selectedFee}</strong> (automatically applied)</span>
            </div>
          )}
          <Form.Item name="date" label="Date & Time" rules={[{ required: true }]}>
            <DatePicker
              className="w-full"
              showTime={{ format: 'HH:mm' }}
              format="YYYY-MM-DD HH:mm"
              disabledDate={d => d && d < dayjs().startOf('day')}
            />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={3} placeholder="Reason for visit…" />
          </Form.Item>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => { setOpen(false); form.resetFields() }} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Creating…' : 'Create Appointment'}</button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
