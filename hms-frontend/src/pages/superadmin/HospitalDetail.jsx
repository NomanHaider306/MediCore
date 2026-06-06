import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Table, Modal, Select, message, Skeleton } from 'antd'
import { ArrowLeft, Building2, Users, CalendarDays, TrendingUp } from 'lucide-react'
import {
  getHospitalById, getAdminsForHospital, getUnassignedAdmins,
  assignAdmin, removeAdmin, setHospitalStatus, deleteHospital,
} from '../../services/api.js'
import { getSuperAdmin, formatPKR, statusBadgeClass } from '../../lib/superAdminUtils.js'

export default function HospitalDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const sa = getSuperAdmin()
  const [hospital, setHospital] = useState(null)
  const [admins, setAdmins] = useState([])
  const [unassigned, setUnassigned] = useState([])
  const [loading, setLoading] = useState(true)
  const [assignOpen, setAssignOpen] = useState(false)
  const [selectedAdmin, setSelectedAdmin] = useState(null)
  const [confirmName, setConfirmName] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => { load() }, [id])

  async function load() {
    setLoading(true)
    try {
      const [hRes, aRes] = await Promise.all([
        getHospitalById(id),
        getAdminsForHospital(id),
      ])
      setHospital(hRes.data)
      setAdmins(aRes.data)
    } catch { message.error('Hospital not found') }
    finally { setLoading(false) }
  }

  async function openAssign() {
    const { data } = await getUnassignedAdmins()
    setUnassigned(data)
    setAssignOpen(true)
  }

  async function handleAssign() {
    if (!selectedAdmin) return
    try {
      await assignAdmin(id, selectedAdmin, sa.superAdminId)
      message.success('Admin assigned')
      setAssignOpen(false)
      setSelectedAdmin(null)
      load()
    } catch { message.error('Failed to assign admin') }
  }

  async function handleRemove(adminId) {
    try {
      await removeAdmin(id, adminId)
      message.success('Admin removed')
      load()
    } catch { message.error('Failed to remove admin') }
  }

  if (loading) return <Skeleton active paragraph={{ rows: 12 }} />
  if (!hospital) return null

  const yearsOnPlatform = Math.max(0, Math.floor((Date.now() - new Date(hospital.createdAt)) / (365.25 * 86400000)))

  const adminCols = [
    { title: 'Name', dataIndex: 'name', render: v => <span className="font-medium">{v}</span> },
    { title: 'Email', dataIndex: 'email', render: v => v || '—' },
    { title: 'Assigned', dataIndex: 'assignedAt' },
    {
      title: '',
      key: 'action',
      align: 'right',
      render: (_, r) => (
        <button onClick={() => handleRemove(r.adminId)}
          className="text-xs text-red-600 hover:underline">Remove</button>
      ),
    },
  ]

  const stats = [
    { icon: Users, label: 'Doctors', value: hospital.doctorCount, bg: 'bg-teal-100 text-teal-600' },
    { icon: Users, label: 'Patients', value: hospital.patientCount, bg: 'bg-violet-100 text-violet-600' },
    { icon: CalendarDays, label: 'Appointments', value: hospital.appointmentCount, bg: 'bg-sky-100 text-sky-600' },
    { icon: TrendingUp, label: 'Revenue', value: formatPKR(hospital.totalRevenue), bg: 'bg-amber-100 text-amber-600' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-center gap-4">
        <button onClick={() => navigate('/superadmin/hospitals')} className="p-2 rounded-lg hover:bg-white border border-slate-200">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold text-slate-800">{hospital.name}</h1>
            <span className={`px-2.5 py-0.5 rounded-full text-xs ${statusBadgeClass(hospital.status)}`}>{hospital.status}</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-3 text-sm">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-500" /> Hospital Details
          </h3>
          {[
            ['Address', hospital.address],
            ['City', `${hospital.city}, ${hospital.country}`],
            ['Phone', hospital.phone],
            ['Email', hospital.email],
            ['License', hospital.licenseNumber],
            ['Type', hospital.hospitalType],
            ['Bed Capacity', hospital.bedCapacity],
            ['On Platform', `${yearsOnPlatform} year(s) since ${hospital.createdAt}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between border-b border-slate-50 pb-2">
              <span className="text-slate-500">{k}</span>
              <span className="text-slate-800 font-medium">{v || '—'}</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          {stats.map(({ icon: Icon, label, value, bg }) => (
            <div key={label} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <div className={`${bg} rounded-xl p-3 w-fit mb-3`}><Icon className="w-5 h-5" /></div>
              <p className="text-2xl font-bold text-slate-800">{value}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-slate-800">Assigned Admins</h3>
          <button onClick={openAssign} className="btn-primary text-sm">Assign New Admin</button>
        </div>
        <Table columns={adminCols} dataSource={admins} rowKey="adminId" pagination={false}
          locale={{ emptyText: 'No admins assigned yet.' }} />
      </div>

      <div className="bg-white rounded-2xl border-2 border-red-100 p-6">
        <h3 className="font-semibold text-red-700 mb-2">Danger Zone</h3>
        <p className="text-sm text-slate-500 mb-4">These actions affect hospital access on the platform.</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setHospitalStatus(id, hospital.status === 'Active' ? 'Suspended' : 'Active').then(() => { message.success('Status updated'); load() })}
            className="px-4 py-2 rounded-lg border border-amber-300 text-amber-700 hover:bg-amber-50 text-sm font-medium">
            {hospital.status === 'Active' ? 'Suspend Hospital' : 'Activate Hospital'}
          </button>
          <button onClick={() => setDeleteOpen(true)}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 text-sm font-medium">
            Permanently Remove
          </button>
        </div>
      </div>

      <Modal title="Assign Admin" open={assignOpen} onCancel={() => setAssignOpen(false)} onOk={handleAssign} okText="Assign">
        <Select className="w-full mt-4" placeholder="Select an admin" value={selectedAdmin}
          onChange={setSelectedAdmin}
          options={unassigned.map(a => ({ value: a.adminId, label: a.name }))} />
      </Modal>

      <Modal title="Confirm Removal" open={deleteOpen}
        onCancel={() => { setDeleteOpen(false); setConfirmName('') }}
        okButtonProps={{ danger: true, disabled: confirmName !== hospital.name }}
        onOk={async () => {
          await deleteHospital(id)
          message.success('Hospital suspended')
          navigate('/superadmin/hospitals')
        }}>
        <p className="text-sm text-slate-600 mb-3">Type the hospital name to confirm:</p>
        <input value={confirmName} onChange={e => setConfirmName(e.target.value)}
          className="input w-full" placeholder={hospital.name} />
      </Modal>
    </div>
  )
}
