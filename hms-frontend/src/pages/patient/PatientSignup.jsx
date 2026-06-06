import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, ArrowLeft, Eye, EyeOff, CheckCircle2, AlertCircle, Users } from 'lucide-react'
import { cn } from '../../lib/utils.js'
import api from '../../services/api.js'

const perks = [
  'Book appointments online 24/7',
  'View your full health history',
  'Receive appointment reminders',
  'Access prescriptions & diagnoses',
]

export default function PatientSignup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  function update(field) {
    return e => setForm(p => ({ ...p, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    setLoading(true)
    try {
      await api.post('/api/patient/signup', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      })
      setSuccess(true)
      setTimeout(() => navigate('/login/patient'), 2500)
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Account Created!</h2>
        <p className="text-slate-500 mb-1">Welcome to MediCore, <span className="font-semibold text-slate-700">{form.name}</span>.</p>
        <p className="text-slate-400 text-sm">Redirecting you to login…</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[42%] bg-gradient-to-br from-blue-500 to-primary-500 p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full bg-white/10 blur-3xl" />
        </div>

        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Heart className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl">MediCore</span>
        </div>

        <div className="relative">
          <div className="w-20 h-20 rounded-3xl bg-white/15 flex items-center justify-center mb-6">
            <Users className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold mb-3">Join MediCore today</h2>
          <p className="text-white/70 mb-8">Create your patient account and take control of your health journey.</p>
          <div className="space-y-3">
            {perks.map(p => (
              <div key={p} className="flex items-center gap-3 text-sm text-white/85">
                <div className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                </div>
                {p}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-white/50 text-xs">Free to join · Secure & private · HIPAA ready</p>
      </div>

      {/* Right panel – form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-surface overflow-y-auto">
        <div className="w-full max-w-md">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600 transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Create your account</h1>
            <p className="text-slate-500 text-sm">Free patient account — no credit card required.</p>
          </div>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" placeholder="John Doe" value={form.name} onChange={update('name')} required />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input className="input" type="email" placeholder="john@email.com" value={form.email} onChange={update('email')} required />
            </div>
            <div>
              <label className="label">Phone Number <span className="text-slate-400 font-normal">(optional)</span></label>
              <input className="input" type="tel" placeholder="+1 (212) 555-0100" value={form.phone} onChange={update('phone')} />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input className="input pr-11"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Min 6 characters"
                  value={form.password}
                  onChange={update('password')}
                  required
                />
                <button type="button" tabIndex={-1}
                  onClick={() => setShowPwd(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input className="input"
                type="password"
                placeholder="Re-enter password"
                value={form.confirm}
                onChange={update('confirm')}
                required
              />
            </div>

            <button type="submit" disabled={loading}
              className={cn('w-full btn-lg bg-gradient-to-r from-blue-500 to-primary-500 text-white font-semibold rounded-xl shadow-sm hover:shadow-glow transition-all mt-2', loading && 'opacity-70 cursor-not-allowed')}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Creating account…
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
          <p className="text-center text-xs text-slate-400 mt-4">
            By signing up you agree to our{' '}
            <a href="#" className="underline hover:text-primary-500">Terms of Service</a> and{' '}
            <a href="#" className="underline hover:text-primary-500">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  )
}
