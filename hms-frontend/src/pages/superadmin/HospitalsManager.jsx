import { useState, useEffect, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Select, Dropdown, message } from 'antd'
import { Building2, MapPin, Plus, MoreVertical } from 'lucide-react'
import { getAllHospitals, setHospitalStatus, deleteHospital } from '../../services/api.js'
import { formatPKR, statusBadgeClass, typeBadgeClass } from '../../lib/superAdminUtils.js'

export default function HospitalsManager() {
  const navigate = useNavigate()
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const { data } = await getAllHospitals()
      setHospitals(data)
    } finally { setLoading(false) }
  }

  async function changeStatus(id, status) {
    try {
      await setHospitalStatus(id, status)
      message.success(`Hospital ${status.toLowerCase()}`)
      load()
    } catch { message.error('Failed to update status') }
  }

  async function handleDelete(id) {
    try {
      await deleteHospital(id)
      message.success('Hospital suspended')
      load()
    } catch { message.error('Failed to suspend hospital') }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return hospitals.filter(h => {
      const matchSearch = !q || h.name.toLowerCase().includes(q) || (h.city ?? '').toLowerCase().includes(q)
      const matchStatus = statusFilter === 'All' || h.status === statusFilter
      const matchType = typeFilter === 'All' || h.hospitalType === typeFilter
      return matchSearch && matchStatus && matchType
    })
  }, [hospitals, search, statusFilter, typeFilter])

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Manage Hospitals</h1>
          <p className="text-slate-500 text-sm">{hospitals.length} hospitals on platform</p>
        </div>
        <Link to="/superadmin/create-hospital" className="btn-primary">
          <Plus className="w-4 h-4" /> Create Hospital
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex flex-wrap gap-3">
        <input placeholder="Search by name or city…" value={search} onChange={e => setSearch(e.target.value)}
          className="input flex-1 min-w-[200px]" />
        <Select value={statusFilter} onChange={setStatusFilter} className="w-36"
          options={['All', 'Active', 'Suspended', 'Pending'].map(s => ({ label: s, value: s }))} />
        <Select value={typeFilter} onChange={setTypeFilter} className="w-36"
          options={['All', 'Public', 'Private', 'NGO', 'Teaching'].map(s => ({ label: s, value: s }))} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-white rounded-2xl border border-slate-100 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">No hospitals found</p>
          <Link to="/superadmin/create-hospital" className="btn-primary mt-4 inline-flex">Create Hospital</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(h => (
            <div key={h.hospitalId} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-slate-800">{h.name}</h3>
                  <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs ${typeBadgeClass()}`}>{h.hospitalType}</span>
                </div>
                <Dropdown menu={{
                  items: [
                    { key: 'suspend', label: h.status === 'Active' ? 'Suspend' : 'Activate',
                      onClick: () => changeStatus(h.hospitalId, h.status === 'Active' ? 'Suspended' : 'Active') },
                    { key: 'delete', label: 'Delete', danger: true, onClick: () => handleDelete(h.hospitalId) },
                  ],
                }} trigger={['click']}>
                  <button className="p-1 text-slate-400 hover:text-slate-600"><MoreVertical className="w-4 h-4" /></button>
                </Dropdown>
              </div>
              <p className="text-slate-500 text-sm flex items-center gap-1 mt-2">
                <MapPin className="w-3.5 h-3.5" /> {h.city}, {h.country}
              </p>
              <hr className="my-4 border-slate-100" />
              <div className="grid grid-cols-3 gap-2 text-xs text-slate-500 mb-3">
                <div><span className="font-semibold text-slate-700">{h.doctorCount}</span> Doctors</div>
                <div><span className="font-semibold text-slate-700">{h.patientCount}</span> Patients</div>
                <div><span className="font-semibold text-slate-700">{h.appointmentCount}</span> Appts</div>
              </div>
              <p className="text-sky-600 font-semibold text-sm">{formatPKR(h.totalRevenue)}</p>
              <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs ${statusBadgeClass(h.status)}`}>{h.status}</span>
              <div className="mt-4 flex gap-2">
                <button onClick={() => navigate(`/superadmin/hospitals/${h.hospitalId}`)}
                  className="flex-1 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition-all">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
