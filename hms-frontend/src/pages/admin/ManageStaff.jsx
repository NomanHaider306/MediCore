import { useState, useEffect } from 'react'
import { Table, Modal, Form, Input, Select, message, Tabs } from 'antd'
import { UserPlus, Trash2, Users } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import api from '../../services/api.js'
import { adminHospitalParams, adminHospitalId } from '../../lib/adminHospital.js'
import { useAuth } from '../../hooks/useAuth.js'

const { TabPane } = Tabs

function StaffTable({ data, loading, onDelete, roleLabel }) {
  const columns = [
    {
      title: roleLabel,
      dataIndex: 'name',
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <Avatar name={name} size="sm" />
          <div>
            <p className="font-semibold text-slate-800 text-sm">{name}</p>
            <p className="text-xs text-slate-500">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: '',
      key: 'action',
      align: 'right',
      render: (_, r) => (
        <button
          onClick={() => Modal.confirm({
            title: `Remove ${roleLabel}`,
            content: `Remove ${r.name}?`,
            okText: 'Remove',
            okButtonProps: { danger: true },
            onOk: () => onDelete(r),
          })}
          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ]
  return (
    <Table
      columns={columns}
      dataSource={data}
      loading={loading}
      rowKey={r => r.pharmacistId ?? r.receptionistId}
      pagination={{ pageSize: 8, showSizeChanger: false }}
      locale={{ emptyText: <EmptyState icon={Users} title={`No ${roleLabel.toLowerCase()}s`} description={`Add a ${roleLabel.toLowerCase()} using the button above.`} /> }}
    />
  )
}

export default function ManageStaff() {
  const { user } = useAuth()
  const [pharmacists,   setPharmacists]   = useState([])
  const [receptionists, setReceptionists] = useState([])
  const [loading, setLoading]             = useState(true)
  const [open, setOpen]                   = useState(false)
  const [submitting, setSubmitting]       = useState(false)
  const [addRole, setAddRole]             = useState('pharmacist')
  const [form] = Form.useForm()

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    setLoading(true)
    try {
      const params = adminHospitalParams()
      const [pRes, rRes] = await Promise.allSettled([
        api.get('/api/admin/pharmacists', { params }),
        api.get('/api/admin/receptionists', { params }),
      ])
      if (pRes.status === 'fulfilled') setPharmacists(pRes.value.data)
      if (rRes.status === 'fulfilled') setReceptionists(rRes.value.data)
    } finally { setLoading(false) }
  }

  async function handleAdd(values) {
    setSubmitting(true)
    try {
      const endpoint = addRole === 'pharmacist' ? '/api/admin/pharmacist' : '/api/admin/receptionist'
      const hospitalId = adminHospitalId()
      if (!hospitalId) { message.error('Hospital not found. Please log in again.'); return }
      await api.post(endpoint, { ...values, hospitalId })
      message.success('Staff member added')
      form.resetFields()
      setOpen(false)
      fetchAll()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to add staff')
    } finally { setSubmitting(false) }
  }

  async function handleDelete(member) {
    try {
      const id       = member.pharmacistId ?? member.receptionistId
      const endpoint = member.pharmacistId ? `/api/admin/pharmacist/${id}` : `/api/admin/receptionist/${id}`
      await api.delete(endpoint)
      message.success('Staff removed')
      fetchAll()
    } catch { message.error('Failed to remove staff') }
  }

  return (
    <div>
      <PageHeader
        title="Manage Staff"
        subtitle="Pharmacists and Receptionists"
        action={
          <button onClick={() => setOpen(true)} className="btn-primary">
            <UserPlus className="w-4 h-4" /> Add Staff
          </button>
        }
      />

      <div className="card p-0 overflow-hidden">
        <Tabs defaultActiveKey="pharmacist" className="px-4 pt-2">
          <TabPane tab={`Pharmacists (${pharmacists.length})`} key="pharmacist">
            <StaffTable data={pharmacists} loading={loading} onDelete={handleDelete} roleLabel="Pharmacist" />
          </TabPane>
          <TabPane tab={`Receptionists (${receptionists.length})`} key="receptionist">
            <StaffTable data={receptionists} loading={loading} onDelete={handleDelete} roleLabel="Receptionist" />
          </TabPane>
        </Tabs>
      </div>

      <Modal
        title={<span className="font-bold text-slate-900">Add Staff Member</span>}
        open={open}
        onCancel={() => { setOpen(false); form.resetFields() }}
        footer={null}
        width={480}
      >
        <Form form={form} layout="vertical" onFinish={handleAdd} className="mt-4">
          <Form.Item label="Role">
            <Select value={addRole} onChange={setAddRole} className="w-full">
              <Select.Option value="pharmacist">Pharmacist</Select.Option>
              <Select.Option value="receptionist">Receptionist</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
            <Input className="input" placeholder="Full name" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input className="input" placeholder="staff@hospital.com" />
          </Form.Item>
          <Form.Item name="password" label="Temporary Password" rules={[{ required: true, min: 6 }]}>
            <Input.Password placeholder="••••••••" />
          </Form.Item>
          <div className="flex gap-3 justify-end mt-6">
            <button type="button" onClick={() => { setOpen(false); form.resetFields() }} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Adding…' : 'Add Staff'}</button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
