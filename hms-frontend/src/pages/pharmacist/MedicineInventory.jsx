import { useState, useEffect } from 'react'
import { Table, Modal, Form, Input, InputNumber, DatePicker, message } from 'antd'
import { Plus, Trash2, Pill, Search, Edit2 } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Badge from '../../components/ui/Badge.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { formatDate, formatCurrency } from '../../lib/utils.js'
import api from '../../services/api.js'
import { getSessionHospitalId, sessionHospitalParams } from '../../lib/adminHospital.js'
import dayjs from 'dayjs'

export default function MedicineInventory() {
  const [meds, setMeds]         = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading]   = useState(true)
  const [open, setOpen]         = useState(false)
  const [editing, setEditing]   = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [search, setSearch]     = useState('')
  const [form] = Form.useForm()

  useEffect(() => { fetchMeds() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(meds.filter(m => m.name.toLowerCase().includes(q)))
  }, [search, meds])

  async function fetchMeds() {
    setLoading(true)
    try {
      const { data } = await api.get('/api/pharmacist/inventory', { params: sessionHospitalParams() })
      setMeds(data); setFiltered(data)
    } finally { setLoading(false) }
  }

  function openEdit(record) {
    setEditing(record)
    form.setFieldsValue({
      ...record,
      expiryDate: record.expiryDate ? dayjs(record.expiryDate) : null,
    })
    setOpen(true)
  }

  function openNew() {
    setEditing(null)
    form.resetFields()
    setOpen(true)
  }

  async function handleSave(values) {
    setSubmitting(true)
    const hospitalId = getSessionHospitalId()
    if (!hospitalId) { message.error('Hospital not found. Please log in again.'); return }
    const payload = { ...values, expiryDate: values.expiryDate?.format('YYYY-MM-DD'), hospitalId }
    try {
      if (editing) {
        await api.put(`/api/pharmacist/medicine/${editing.medicineId}`, payload)
        message.success('Medicine updated')
      } else {
        await api.post('/api/pharmacist/medicine', payload)
        message.success('Medicine added')
      }
      form.resetFields()
      setOpen(false)
      setEditing(null)
      fetchMeds()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save')
    } finally { setSubmitting(false) }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/api/pharmacist/medicine/${id}`, { params: sessionHospitalParams() })
      message.success('Medicine removed')
      fetchMeds()
    } catch { message.error('Failed to remove') }
  }

  const columns = [
    {
      title: 'Medicine Name',
      dataIndex: 'name',
      render: name => <span className="font-semibold text-slate-800">{name}</span>,
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      render: v => <span className="font-medium text-slate-700">{v} units</span>,
      align: 'right',
    },
    {
      title: 'Price',
      dataIndex: 'price',
      render: v => <span className="font-semibold text-emerald-600">{formatCurrency(v)}</span>,
      align: 'right',
    },
    {
      title: 'Expiry Date',
      dataIndex: 'expiryDate',
      render: v => <span className="text-sm text-slate-600">{formatDate(v)}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'quantity',
      render: v => <Badge status={v === 0 ? 'Out of Stock' : v <= 10 ? 'Low Stock' : 'In Stock'} />,
    },
    {
      title: '',
      key: 'actions',
      align: 'right',
      render: (_, r) => (
        <div className="flex items-center gap-1 justify-end">
          <button onClick={() => openEdit(r)} className="p-2 rounded-lg text-slate-400 hover:text-primary-500 hover:bg-primary-50 transition-all">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={() => Modal.confirm({
            title: 'Remove Medicine',
            content: `Remove ${r.name} from inventory?`,
            okText: 'Remove', okButtonProps: { danger: true },
            onOk: () => handleDelete(r.medicineId),
          })} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Medicine Inventory"
        subtitle={`${meds.length} medicines in stock`}
        action={
          <button onClick={openNew} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Medicine
          </button>
        }
      />

      <div className="card mb-6">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search medicines…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <Table
          columns={columns}
          dataSource={filtered}
          loading={loading}
          rowKey="medicineId"
          pagination={{ pageSize: 10, showSizeChanger: false }}
          locale={{ emptyText: <EmptyState icon={Pill} title="No medicines" description="Add your first medicine to the inventory." /> }}
        />
      </div>

      <Modal
        title={<span className="font-bold text-slate-900">{editing ? 'Edit Medicine' : 'Add Medicine'}</span>}
        open={open}
        onCancel={() => { setOpen(false); setEditing(null); form.resetFields() }}
        footer={null}
        width={480}
      >
        <Form form={form} layout="vertical" onFinish={handleSave} className="mt-4">
          <Form.Item name="name" label="Medicine Name" rules={[{ required: true }]}>
            <Input className="input" placeholder="Paracetamol 500mg" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
              <InputNumber className="w-full" min={0} placeholder="100" />
            </Form.Item>
            <Form.Item name="price" label="Price ($)" rules={[{ required: true }]}>
              <InputNumber className="w-full" min={0} step={0.01} placeholder="0.00" />
            </Form.Item>
          </div>
          <Form.Item name="expiryDate" label="Expiry Date" rules={[{ required: true }]}>
            <DatePicker className="w-full" format="YYYY-MM-DD" disabledDate={d => d && d < dayjs()} />
          </Form.Item>
          <div className="flex gap-3 justify-end mt-6">
            <button type="button" onClick={() => { setOpen(false); form.resetFields() }} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving…' : editing ? 'Update' : 'Add Medicine'}
            </button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
