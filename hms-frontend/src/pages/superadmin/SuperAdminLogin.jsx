import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { superAdminLogin } from '../../services/api.js'
import { setSuperAdmin } from '../../lib/superAdminUtils.js'

const features = [
  'Manage all hospitals',
  'Review & approve requests',
  'Platform-wide analytics',
]

export default function SuperAdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await superAdminLogin({ email, password })
      setSuperAdmin(data)
      navigate('/superadmin')
    } catch {
      setError('Invalid credentials. This area is restricted.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <div className="lg:w-1/2 bg-slate-900 text-white p-10 flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative z-10 flex-1">
          <h1 className="text-3xl font-bold">MediCore</h1>
          <p className="text-slate-400 mt-2">Platform Command Center</p>
          <ul className="mt-12 space-y-4">
            {features.map(f => (
              <li key={f} className="flex items-center gap-3 text-slate-300">
                <CheckCircle2 className="w-5 h-5 text-teal-400 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <Link to="/" className="relative z-10 text-slate-500 text-sm hover:text-slate-300 transition-colors">
          ← Back to main site
        </Link>
      </div>

      <div className="lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-[400px] border-t-4 border-violet-600 pt-8">
          <p className="text-xs tracking-widest text-violet-600 font-semibold">SUPERADMIN ACCESS</p>
          <h2 className="text-2xl font-bold text-slate-800 mt-2">Platform Login</h2>
          <p className="text-slate-400 text-sm mt-1">Restricted access. Authorized personnel only.</p>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                  placeholder="admin@medicore.health" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Password</label>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPw ? 'text' : 'password'} required value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none" />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50">
              {loading ? 'Signing in…' : 'Sign in to Platform'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
