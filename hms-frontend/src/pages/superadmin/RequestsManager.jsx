import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Table, Tabs, Drawer, Modal, Input, message, Popover, Form } from 'antd'
import { ClipboardList, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { getAllRequests, getRequestById, approveRequest, rejectRequest } from '../../services/api.js'
import { getSuperAdmin, maskCNIC, statusBadgeClass } from '../../lib/superAdminUtils.js'

export default function RequestsManager() {
  const navigate = useNavigate()
  const sa = getSuperAdmin()
  const [requests, setRequests] = useState([])
  const [allRequests, setAllRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [credentialsOpen, setCredentialsOpen] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [approving, setApproving] = useState(false)
  const [credForm] = Form.useForm()

  function generatePassword() {
    const year = new Date().getFullYear()
    const suffix = Math.floor(Math.random() * 90 + 10)
    return `Hosp@${year}!${suffix}`
  }

  function openCredentialsModal() {
    credForm.setFieldsValue({
      adminName: selected?.requesterName ?? '',
      adminEmail: selected?.requesterEmail ?? '',
      adminPassword: generatePassword(),
    })
    setShowPassword(false)
    setCredentialsOpen(true)
  }

  async function handleConfirmApprove() {
    try {
      const values = await credForm.validateFields()
      setApproving(true)
      const { data } = await approveRequest(selected.requestId, {
        superAdminId: sa.superAdminId,
        adminName: values.adminName,
        adminEmail: values.adminEmail,
        adminPassword: values.adminPassword,
      })
      const email = selected.requesterEmail
      if (data.emailWarning) {
        message.warning(`Hospital approved, but credentials email could not be sent to ${email}.`)
      } else {
        message.success(`Hospital approved and credentials sent to ${email}.`)
      }
      setCredentialsOpen(false)
      setDrawerOpen(false)
      credForm.resetFields()
      load(tab)
      getAllRequests('all').then(({ data: d }) => setAllRequests(d)).catch(() => {})
      if (data.hospitalId) navigate(`/superadmin/hospitals/${data.hospitalId}`)
    } catch (err) {
      if (err.errorFields) return
      message.error(err.response?.data?.message ?? 'Approval failed')
    } finally {
      setApproving(false)
    }
  }

  useEffect(() => { load(tab) }, [tab])

  useEffect(() => {
    getAllRequests('all').then(({ data }) => setAllRequests(data)).catch(() => {})
  }, [])

  async function load(status) {
    setLoading(true)
    try {
      const { data } = await getAllRequests(status)
      setRequests(data)
    } finally { setLoading(false) }
  }

  async function openReview(id) {
    const { data } = await getRequestById(id)
    setSelected(data)
    setDrawerOpen(true)
  }

  async function handleReject() {
    if (!rejectReason.trim()) { message.error('Please provide a rejection reason'); return }
    try {
      await rejectRequest(selected.requestId, sa.superAdminId, rejectReason)
      message.success('Request rejected')
      setRejectOpen(false)
      setDrawerOpen(false)
      setRejectReason('')
      load(tab)
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Rejection failed')
    }
  }

  const counts = {
    total: allRequests.length,
    pending: allRequests.filter(r => r.status === 'Pending').length,
    approved: allRequests.filter(r => r.status === 'Approved').length,
    rejected: allRequests.filter(r => r.status === 'Rejected').length,
  }

  const columns = [
    {
      title: 'Hospital',
      key: 'hospital',
      render: (_, r) => (
        <div>
          <p className="font-semibold text-slate-800">{r.hospitalName}</p>
          <span className="text-xs px-2 py-0.5 rounded-full bg-sky-100 text-sky-700">{r.hospitalType}</span>
        </div>
      ),
    },
    {
      title: 'Requester',
      key: 'requester',
      render: (_, r) => (
        <div className="text-sm">
          <p className="font-medium">{r.requesterName}</p>
          <p className="text-slate-500 text-xs">{r.requesterEmail}</p>
          <p className="text-slate-400 text-xs">{maskCNIC(r.requesterCNIC)}</p>
        </div>
      ),
    },
    { title: 'License', dataIndex: 'licenseNumber', render: v => <span className="text-xs font-mono">{v}</span> },
    { title: 'City', dataIndex: 'city' },
    { title: 'Beds', dataIndex: 'bedCapacity', align: 'right' },
    {
      title: 'Submitted',
      dataIndex: 'submittedAt',
      render: (v, r) => (
        <span title={v} className="text-sm text-slate-600">{r.daysAgo} days ago</span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: s => <span className={`px-2.5 py-0.5 rounded-full text-xs ${statusBadgeClass(s)}`}>{s}</span>,
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) => {
        if (r.status === 'Pending') {
          return (
            <button onClick={() => openReview(r.requestId)}
              className="text-sm text-sky-600 font-medium hover:underline">Review</button>
          )
        }
        if (r.status === 'Approved') {
          return <Link to="/superadmin/hospitals" className="text-sm text-teal-600 hover:underline">View Hospital →</Link>
        }
        if (r.status === 'Rejected') {
          return (
            <Popover content={r.rejectionReason || 'No reason provided'} title="Rejection Reason">
              <button className="text-sm text-slate-500 hover:underline">Reason</button>
            </Popover>
          )
        }
        return null
      },
    },
  ]

  const tabItems = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Hospital Requests</h1>
        <div className="flex flex-wrap gap-4 mt-3 text-sm">
          <span>Total: <strong>{counts.total}</strong></span>
          <span className="text-amber-600">Pending: <strong>{counts.pending}</strong></span>
          <span className="text-green-600">Approved: <strong>{counts.approved}</strong></span>
          <span className="text-red-600">Rejected: <strong>{counts.rejected}</strong></span>
        </div>
      </div>

      <Tabs activeKey={tab} onChange={setTab} items={tabItems} />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <Table columns={columns} dataSource={requests} loading={loading} rowKey="requestId"
          pagination={{ pageSize: 10 }} scroll={{ x: true }}
          locale={{ emptyText: (
            <div className="py-12 text-center">
              <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-500">No requests in this category</p>
            </div>
          )}} />
      </div>

      <Drawer title="Request Details" open={drawerOpen} onClose={() => setDrawerOpen(false)} width={600}
        footer={selected?.status === 'Pending' ? (
          <div className="flex gap-3 justify-end">
            <button onClick={() => setRejectOpen(true)}
              className="px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">Reject</button>
            <button onClick={openCredentialsModal}
              className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">Approve</button>
          </div>
        ) : null}>
        {selected && (
          <div className="space-y-4 text-sm">
            {[
              ['Hospital Name', selected.hospitalName],
              ['Type', selected.hospitalType],
              ['License Number', selected.licenseNumber],
              ['Bed Capacity', selected.bedCapacity],
              ['Years Operating', selected.yearsOperating],
              ['Address', selected.address],
              ['City', `${selected.city}, ${selected.country}`],
              ['Phone', selected.phone],
              ['Requester', selected.requesterName],
              ['Email', selected.requesterEmail],
              ['CNIC', selected.requesterCNIC],
              ['Submitted', selected.submittedAt],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">{k}</span>
                <span className="text-slate-800 font-medium text-right max-w-[60%]">{v}</span>
              </div>
            ))}
            <div>
              <p className="text-slate-500 mb-1">Justification</p>
              <p className="text-slate-800 bg-slate-50 rounded-lg p-3">{selected.justification}</p>
            </div>
          </div>
        )}
      </Drawer>

      <Modal title="Rejection Reason" open={rejectOpen} onCancel={() => setRejectOpen(false)} onOk={handleReject} okText="Reject Request">
        <Input.TextArea rows={4} value={rejectReason} onChange={e => setRejectReason(e.target.value)}
          placeholder="Explain why this request is being rejected…" className="mt-4" />
      </Modal>

      <Modal
        title="Set Hospital Admin Credentials"
        open={credentialsOpen}
        onCancel={() => { setCredentialsOpen(false); credForm.resetFields() }}
        onOk={handleConfirmApprove}
        okText="Confirm & Approve"
        confirmLoading={approving}
        destroyOnClose
      >
        <p className="text-sm text-slate-500 mb-4">
          These credentials will be emailed to{' '}
          <strong className="text-slate-700">{selected?.requesterEmail}</strong> after approval.
        </p>
        <Form form={credForm} layout="vertical">
          <Form.Item name="adminName" label="Admin Name" rules={[{ required: true, message: 'Admin name is required' }]}>
            <Input placeholder="Hospital Administrator" />
          </Form.Item>
          <Form.Item name="adminEmail" label="Admin Email" rules={[{ required: true, type: 'email', message: 'Valid email required' }]}>
            <Input type="email" placeholder="admin@hospital.com" />
          </Form.Item>
          <Form.Item name="adminPassword" label="Admin Password" rules={[{ required: true, min: 6, message: 'Password must be at least 6 characters' }]}>
            <Input
              type={showPassword ? 'text' : 'password'}
              suffix={
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => credForm.setFieldValue('adminPassword', generatePassword())}
                    className="text-xs text-sky-600 hover:text-sky-800 flex items-center gap-0.5 px-1" title="Generate password">
                    <RefreshCw className="w-3 h-3" /> Generate
                  </button>
                  <button type="button" onClick={() => setShowPassword(s => !s)} className="text-slate-400 hover:text-slate-600 p-0.5">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              }
            />
          </Form.Item>
        </Form>
        <p className="text-xs text-slate-400">Admin logs in at /login/admin using the <strong>Admin Name</strong> and password above.</p>
      </Modal>
    </div>
  )
}
