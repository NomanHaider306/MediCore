import { getSuperAdmin } from '../../lib/superAdminUtils.js'
import { Shield } from 'lucide-react'

export default function SuperAdminProfile() {
  const user = getSuperAdmin()

  const initials = (user?.name ?? 'SA').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <h1 className="text-2xl font-semibold text-slate-800 mb-8">Profile</h1>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center">
        <div className="w-20 h-20 rounded-full bg-violet-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
          {initials}
        </div>
        <h2 className="text-xl font-semibold text-slate-800">{user?.name}</h2>
        <p className="text-slate-500 text-sm mt-1">{user?.email}</p>
        <span className="inline-block mt-3 px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold">
          Platform Administrator
        </span>
        <div className="mt-8 text-left space-y-3 text-sm border-t border-slate-100 pt-6">
          <div className="flex justify-between">
            <span className="text-slate-500">Role</span>
            <span className="font-medium">SuperAdmin</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">SuperAdmin ID</span>
            <span className="font-medium">#{user?.superAdminId}</span>
          </div>
        </div>
      </div>
      <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 flex gap-3">
        <Shield className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-slate-600">
          For credential changes, contact your system developer. SuperAdmin accounts are managed at the platform level.
        </p>
      </div>
    </div>
  )
}
