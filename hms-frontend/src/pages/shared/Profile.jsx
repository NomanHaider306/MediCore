import { useState } from 'react'
import { message } from 'antd'
import { Camera, Mail, Phone, Shield, User, Stethoscope, Pill, ClipboardList } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import { cn } from '../../lib/utils.js'

const roleInfo = {
  admin:        { label: 'Administrator',  Icon: Shield,      color: 'from-purple-500 to-violet-500' },
  doctor:       { label: 'Doctor',         Icon: Stethoscope, color: 'from-teal-500 to-emerald-500' },
  patient:      { label: 'Patient',        Icon: User,        color: 'from-blue-500 to-primary-500' },
  pharmacist:   { label: 'Pharmacist',     Icon: Pill,        color: 'from-amber-500 to-orange-500' },
  receptionist: { label: 'Receptionist',   Icon: ClipboardList,color:'from-pink-500 to-rose-500' },
}

export default function Profile() {
  const { user } = useAuth()
  const role     = user?.role ?? 'patient'
  const info     = roleInfo[role] ?? roleInfo.patient
  const { Icon, color, label } = info

  const [editing, setEditing]   = useState(false)
  const [form, setForm]         = useState({
    name:      user?.name ?? '',
    email:     user?.email ?? '',
    phone:     user?.phone ?? '',
    specialty: user?.specialty ?? '',
    timings:   user?.timings ?? '',
  })

  function handleSave() {
    message.success('Profile updated (UI only — wire to your API as needed)')
    setEditing(false)
  }

  return (
    <div>
      <PageHeader title="My Profile" subtitle="View and manage your personal information." />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="card text-center">
          <div className="relative inline-block mb-4">
            <div className={cn('w-24 h-24 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-3xl font-bold mx-auto', color)}>
              {(user?.name ?? 'U')[0].toUpperCase()}
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white shadow-lg hover:bg-primary-600 transition-colors">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <h2 className="font-bold text-slate-900 text-xl">{user?.name ?? 'User'}</h2>
          <p className="text-slate-500 text-sm mb-3">{user?.email ?? ''}</p>
          <div className={cn('inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-white text-sm font-semibold bg-gradient-to-r', color)}>
            <Icon className="w-4 h-4" />
            {label}
          </div>

          <div className="mt-6 space-y-3 text-left">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <Mail className="w-4 h-4 text-primary-500" />
              <span className="text-sm text-slate-700 truncate">{user?.email ?? '—'}</span>
            </div>
            {user?.phone && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <Phone className="w-4 h-4 text-teal-500" />
                <span className="text-sm text-slate-700">{user.phone}</span>
              </div>
            )}
            {user?.specialty && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <Stethoscope className="w-4 h-4 text-purple-500" />
                <span className="text-sm text-slate-700">{user.specialty}</span>
              </div>
            )}
          </div>
        </div>

        {/* Edit form */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">Personal Information</h3>
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn-outline text-sm">
                Edit Profile
              </button>
            )}
          </div>

          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="label">Full Name</label>
                <input
                  className={cn('input', !editing && 'bg-slate-50 cursor-not-allowed')}
                  readOnly={!editing}
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="label">Email Address</label>
                <input
                  className="input bg-slate-50 cursor-not-allowed"
                  readOnly
                  value={form.email}
                />
                <p className="text-xs text-slate-400 mt-1">Email cannot be changed here.</p>
              </div>
            </div>

            {role === 'patient' && (
              <div>
                <label className="label">Phone Number</label>
                <input
                  className={cn('input', !editing && 'bg-slate-50 cursor-not-allowed')}
                  readOnly={!editing}
                  value={form.phone}
                  placeholder="+1 (555) 000-0000"
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                />
              </div>
            )}

            {role === 'doctor' && (
              <>
                <div>
                  <label className="label">Specialty</label>
                  <input
                    className={cn('input', !editing && 'bg-slate-50 cursor-not-allowed')}
                    readOnly={!editing}
                    value={form.specialty}
                    onChange={e => setForm(p => ({ ...p, specialty: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="label">Working Timings</label>
                  <input
                    className={cn('input', !editing && 'bg-slate-50 cursor-not-allowed')}
                    readOnly={!editing}
                    value={form.timings}
                    onChange={e => setForm(p => ({ ...p, timings: e.target.value }))}
                  />
                </div>
              </>
            )}

            <div>
              <label className="label">Role</label>
              <input className="input bg-slate-50 cursor-not-allowed" readOnly value={label} />
            </div>

            {editing && (
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="btn-primary">Save Changes</button>
                <button onClick={() => setEditing(false)} className="btn-ghost">Cancel</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Activity card */}
      <div className="card mt-6">
        <h3 className="font-bold text-slate-900 mb-4">Account Activity</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Account Status', value: 'Active', color: 'text-emerald-600' },
            { label: 'Last Login',     value: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), color: 'text-slate-700' },
            { label: 'Member Since',   value: '2026',   color: 'text-slate-700' },
          ].map(({ label, value, color }) => (
            <div key={label} className="text-center p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-400 mb-1">{label}</p>
              <p className={cn('font-bold text-lg', color)}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
