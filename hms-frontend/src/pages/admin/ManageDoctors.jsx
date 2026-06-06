import { useState, useEffect } from 'react'
import { Table, Modal, Form, Input, message } from 'antd'
import { UserPlus, Trash2, Stethoscope, Search } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import api from '../../services/api.js'
import { adminHospitalParams, adminHospitalId } from '../../lib/adminHospital.js'
import { useAuth } from '../../hooks/useAuth.js'

export default function ManageDoctors() {
  const { user } = useAuth()
  const [doctors, setDoctors]   = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading]   = useState(true)
  const [open, setOpen]         = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [search, setSearch]     = useState('')
  const [form] = Form.useForm()

  useEffect(() => { fetchDoctors() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(doctors.filter(d =>
      d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q) || d.email.toLowerCase().includes(q)
    ))
  }, [search, doctors])

  async function fetchDoctors() {
    setLoading(true)
    try {
      const { data } = await api.get('/api/admin/doctors', { params: adminHospitalParams() })
      setDoctors(data)
      setFiltered(data)
    } catch { message.error('Failed to load doctors') }
    finally { setLoading(false) }
  }

  async function handleAdd(values) {
    setSubmitting(true)
    try {
      const hospitalId = adminHospitalId()
      if (!hospitalId) { message.error('Hospital not found. Please log in again.'); return }
      await api.post('/api/admin/doctor', { ...values, hospitalId })
      message.success('Doctor added successfully')
      form.resetFields()
      setOpen(false)
      fetchDoctors()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to add doctor')
    } finally { setSubmitting(false) }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/api/admin/doctor/${id}`)
      message.success('Doctor removed')
      fetchDoctors()
    } catch { message.error('Failed to remove doctor') }
  }

  const columns = [
    {
      title: 'Doctor',
      dataIndex: 'name',
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <Avatar name={name} size="sm" />
          <div>
            <p className="font-semibold text-slate-800 text-sm">Dr. {name}</p>
            <p className="text-xs text-slate-500">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Specialty',
      dataIndex: 'specialty',
      render: v => <span className="badge-blue">{v}</span>,
    },
    {
      title: 'Timings',
      dataIndex: 'timings',
      render: v => <span className="text-sm text-slate-600">{v}</span>,
    },
    {
      title: 'Fee',
      dataIndex: 'consultationFee',
      render: v => <span className="font-semibold text-emerald-600">${v ?? 0}</span>,
    },
    {
      title: '',
      key: 'action',
      align: 'right',
      render: (_, r) => (
        <button
          onClick={() => Modal.confirm({
            title: 'Remove Doctor',
            content: `Are you sure you want to remove Dr. ${r.name}?`,
            okText: 'Remove',
            okButtonProps: { danger: true },
            onOk: () => handleDelete(r.doctorId),
          })}
          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Manage Doctors"
        subtitle={`${doctors.length} registered doctor${doctors.length !== 1 ? 's' : ''}`}
        action={
          <button onClick={() => setOpen(true)} className="btn-primary">
            <UserPlus className="w-4 h-4" /> Add Doctor
          </button>
        }
      />

      {/* Search */}
      <div className="card mb-6">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by name, specialty, email…"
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
          rowKey="doctorId"
          pagination={{ pageSize: 8, showSizeChanger: false }}
          locale={{ emptyText: <EmptyState icon={Stethoscope} title="No doctors found" description="Add your first doctor using the button above." /> }}
          className="ant-table-striped"
        />
      </div>

      {/* Add Doctor Modal */}
      <Modal
        title={<span className="font-bold text-slate-900">Add New Doctor</span>}
        open={open}
        onCancel={() => { setOpen(false); form.resetFields() }}
        footer={null}
        width={520}
      >
        <Form form={form} layout="vertical" onFinish={handleAdd} className="mt-4">
          <Form.Item name="name" label="Full Name" rules={[{ required: true, message: 'Name is required' }]}>
            <Input className="input" placeholder="Dr. Jane Smith" />
          </Form.Item>
          <Form.Item name="email" label="Email Address" rules={[{ required: true, type: 'email' }]}>
            <Input className="input" placeholder="doctor@hospital.com" />
          </Form.Item>
          <Form.Item name="specialty" label="Specialty" rules={[{ required: true }]}>
            <Input className="input" placeholder="Cardiology" />
          </Form.Item>
          <Form.Item name="timings" label="Working Timings" rules={[{ required: true }]}>
            <Input className="input" placeholder="Mon-Fri, 9am-5pm" />
          </Form.Item>
          <Form.Item
            name="consultationFee"
            label="Consultation Fee ($)"
            rules={[{ required: true, message: 'Fee is required' }]}
            initialValue={100}
          >
            <Input type="number" min="0" step="0.01" placeholder="100.00" className="input" />
          </Form.Item>
          <Form.Item name="password" label="Temporary Password" rules={[{ required: true, min: 6 }]}>
            <Input.Password placeholder="••••••••" />
          </Form.Item>
          <div className="flex gap-3 justify-end mt-6">
            <button type="button" onClick={() => { setOpen(false); form.resetFields() }} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Adding…' : 'Add Doctor'}
            </button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
