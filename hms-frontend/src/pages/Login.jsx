import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Eye, EyeOff, AlertCircle, Shield, Stethoscope, Users, Pill, ClipboardList } from 'lucide-react'
import { cn } from '../lib/utils.js'
import api from '../services/api.js'

/* ─── Config ────────────────────────────────────────────────────── */
const roles = [
  { id: 'patient',      label: 'Patient',      icon: Users,        endpoint: '/api/patient/login',      idField: 'patientId',      redirect: '/patient',      placeholder: 'you@email.com',         hasSignup: true },
  { id: 'doctor',       label: 'Doctor',        icon: Stethoscope,  endpoint: '/api/doctor/login',       idField: 'doctorId',       redirect: '/doctor',       placeholder: 'doctor@hospital.com' },
  { id: 'admin',        label: 'Admin',         icon: Shield,       endpoint: '/api/admin/login',        idField: 'adminId',        redirect: '/admin',        placeholder: 'Admin',              useNameField: true },
  { id: 'pharmacist',   label: 'Pharmacist',    icon: Pill,         endpoint: '/api/pharmacist/login',   idField: 'pharmacistId',   redirect: '/pharmacist',   placeholder: 'pharmacist@hospital.com' },
  { id: 'receptionist', label: 'Receptionist',  icon: ClipboardList,endpoint: '/api/receptionist/login', idField: 'receptionistId', redirect: '/receptionist', placeholder: 'reception@hospital.com' },
]

/* ─── Left panel illustration ───────────────────────────────────── */
function Illustration() {
  return (
    <div className="hidden lg:flex flex-col h-full bg-gradient-to-br from-primary-700 via-primary-600 to-teal-600 relative overflow-hidden select-none">
      {/* Background circles */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5" />
      <div className="absolute -bottom-32 -right-20 w-[28rem] h-[28rem] rounded-full bg-white/5" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] rounded-full bg-white/[0.03]" />

      {/* Logo */}
      <div className="relative z-10 p-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white fill-current">
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"/>
            </svg>
          </div>
          <div>
            <p className="text-white font-bold text-xl tracking-tight">MediCore</p>
            <p className="text-white/60 text-xs tracking-widest uppercase font-medium">Hospital Management</p>
          </div>
        </div>
      </div>

      {/* SVG Medical Illustration */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-8">
        <svg viewBox="0 0 420 380" className="w-full max-w-sm drop-shadow-2xl" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Ground / floor */}
          <ellipse cx="210" cy="355" rx="160" ry="14" fill="rgba(255,255,255,0.08)" />

          {/* Background panel / window */}
          <rect x="70" y="60" width="280" height="260" rx="20" fill="rgba(255,255,255,0.07)" />
          <rect x="70" y="60" width="280" height="260" rx="20" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />

          {/* Window panes */}
          <line x1="210" y1="60" x2="210" y2="320" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
          <line x1="70" y1="190" x2="350" y2="190" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />

          {/* Large heart with glow */}
          <path d="M210 270 C210 270 140 220 140 175 C140 155 155 142 172 142 C187 142 200 152 210 165 C220 152 233 142 248 142 C265 142 280 155 280 175 C280 220 210 270 210 270Z"
            fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" />

          {/* ECG line inside heart */}
          <polyline points="160,175 173,175 179,158 186,192 193,165 200,182 207,182 213,175 250,175"
            stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9" />

          {/* Doctor 1 – left figure */}
          {/* Body */}
          <rect x="108" y="200" width="44" height="80" rx="10" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5"/>
          {/* Lab coat lapels */}
          <path d="M118 200 L130 230 L120 200Z" fill="rgba(255,255,255,0.3)" />
          <path d="M142 200 L130 230 L140 200Z" fill="rgba(255,255,255,0.3)" />
          {/* Stethoscope */}
          <path d="M122 215 Q115 225 118 235 Q121 242 128 242" stroke="rgba(255,255,255,0.7)" strokeWidth="2" fill="none" strokeLinecap="round"/>
          <circle cx="128" cy="244" r="3.5" fill="rgba(255,255,255,0.7)"/>
          {/* Head */}
          <circle cx="130" cy="188" r="18" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
          {/* Hair */}
          <path d="M114 186 Q114 170 130 170 Q146 170 146 186" fill="rgba(255,255,255,0.4)"/>
          {/* Face */}
          <circle cx="124" cy="188" r="2" fill="rgba(255,255,255,0.8)"/>
          <circle cx="136" cy="188" r="2" fill="rgba(255,255,255,0.8)"/>
          <path d="M124 196 Q130 200 136 196" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
          {/* Legs */}
          <rect x="112" y="278" width="14" height="42" rx="7" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
          <rect x="134" y="278" width="14" height="42" rx="7" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
          {/* Shoes */}
          <ellipse cx="119" cy="320" rx="10" ry="5" fill="rgba(255,255,255,0.35)"/>
          <ellipse cx="141" cy="320" rx="10" ry="5" fill="rgba(255,255,255,0.35)"/>
          {/* Arms */}
          <rect x="96" y="205" width="14" height="45" rx="7" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" transform="rotate(-8 96 205)"/>
          <rect x="148" y="205" width="14" height="45" rx="7" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" transform="rotate(8 148 205)"/>

          {/* Doctor 2 – right figure */}
          {/* Body */}
          <rect x="268" y="205" width="44" height="78" rx="10" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
          {/* Dress / skirt */}
          <path d="M268 265 Q290 285 312 265 L312 283 Q290 300 268 283Z" fill="rgba(20,184,166,0.4)" stroke="rgba(255,255,255,0.25)" strokeWidth="1"/>
          {/* Lab coat */}
          <rect x="268" y="205" width="44" height="62" rx="10" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
          {/* Head */}
          <circle cx="290" cy="192" r="18" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
          {/* Hair */}
          <path d="M273 188 Q272 170 290 170 Q308 170 308 188" fill="rgba(20,184,166,0.6)"/>
          <path d="M273 188 Q270 200 272 208" stroke="rgba(20,184,166,0.6)" strokeWidth="8" strokeLinecap="round" fill="none"/>
          <path d="M308 188 Q310 200 308 208" stroke="rgba(20,184,166,0.6)" strokeWidth="8" strokeLinecap="round" fill="none"/>
          {/* Face */}
          <circle cx="284" cy="192" r="2" fill="rgba(255,255,255,0.8)"/>
          <circle cx="296" cy="192" r="2" fill="rgba(255,255,255,0.8)"/>
          <path d="M284 200 Q290 204 296 200" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
          {/* Clipboard */}
          <rect x="298" y="222" width="22" height="28" rx="3" fill="rgba(255,255,255,0.3)" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5"/>
          <rect x="304" y="218" width="10" height="5" rx="2.5" fill="rgba(255,255,255,0.5)"/>
          <line x1="302" y1="230" x2="316" y2="230" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
          <line x1="302" y1="235" x2="316" y2="235" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
          <line x1="302" y1="240" x2="312" y2="240" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
          {/* Legs */}
          <rect x="273" y="282" width="14" height="38" rx="7" fill="rgba(20,184,166,0.4)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
          <rect x="294" y="282" width="14" height="38" rx="7" fill="rgba(20,184,166,0.4)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
          {/* Heels */}
          <ellipse cx="280" cy="321" rx="9" ry="4" fill="rgba(255,255,255,0.3)"/>
          <ellipse cx="301" cy="321" rx="9" ry="4" fill="rgba(255,255,255,0.3)"/>
          {/* Arms */}
          <rect x="256" y="210" width="14" height="42" rx="7" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" transform="rotate(-5 256 210)"/>

          {/* Plant pot left */}
          <rect x="60" y="295" width="30" height="22" rx="4" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
          <rect x="63" y="290" width="24" height="8" rx="2" fill="rgba(255,255,255,0.2)"/>
          <path d="M75 290 Q65 270 60 255" stroke="rgba(20,184,166,0.7)" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <ellipse cx="60" cy="253" rx="10" ry="7" fill="rgba(20,184,166,0.5)" />
          <path d="M75 290 Q72 268 78 255" stroke="rgba(20,184,166,0.7)" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <ellipse cx="78" cy="253" rx="9" ry="7" fill="rgba(20,184,166,0.45)" />
          <path d="M75 290 Q82 272 90 262" stroke="rgba(20,184,166,0.6)" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <ellipse cx="92" cy="260" rx="9" ry="7" fill="rgba(20,184,166,0.4)" />

          {/* Floating medical cross */}
          <g opacity="0.25">
            <rect x="355" y="90" width="8" height="28" rx="4" fill="white"/>
            <rect x="347" y="98" width="24" height="8" rx="4" fill="white"/>
          </g>
          <g opacity="0.18">
            <rect x="55" y="120" width="6" height="20" rx="3" fill="white"/>
            <rect x="49" y="126" width="18" height="6" rx="3" fill="white"/>
          </g>
        </svg>
      </div>

      {/* Bottom tagline */}
      <div className="relative z-10 px-10 pb-10">
        <p className="text-white/90 text-xl font-bold leading-snug mb-1">
          Smarter Healthcare,<br />Better Outcomes.
        </p>
        <p className="text-white/50 text-sm">Trusted by 150+ hospitals worldwide.</p>
      </div>
    </div>
  )
}

/* ─── Main component ────────────────────────────────────────────── */
export default function Login() {
  const navigate    = useNavigate()
  const { role }    = useParams()
  const initialRole = roles.find(r => r.id === role) ?? roles[0]

  const [selected, setSelected] = useState(initialRole)
  const [form, setForm]         = useState({ emailOrName: '', password: '' })
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [showPwd, setShowPwd]   = useState(false)

  function selectRole(r) {
    setSelected(r)
    setError('')
    setForm({ emailOrName: '', password: '' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const body = selected.useNameField
        ? { name: form.emailOrName, password: form.password }
        : { email: form.emailOrName, password: form.password }
      const { data } = await api.post(selected.endpoint, body)
      sessionStorage.setItem('hmsUser', JSON.stringify({ ...data, role: selected.id }))
      navigate(selected.redirect)
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left: Illustration ───────────────────────────────────── */}
      <div className="lg:w-[45%] flex-shrink-0">
        <Illustration />
      </div>

      {/* ── Right: Login form ────────────────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-16 py-12 bg-white overflow-y-auto">
        <div className="w-full max-w-md mx-auto">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
                <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"/>
              </svg>
            </div>
            <span className="font-bold text-slate-900 text-lg">MediCore</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-extrabold text-slate-900 mb-1">Login</h1>
          <p className="text-slate-400 text-sm mb-7">Select your role and sign in to your portal.</p>

          {/* ── Role tabs ──────────────────────────────────────────── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-7">
            {roles.map(r => {
              const Icon = r.icon
              const isActive = selected.id === r.id
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRole(r)}
                  className={cn(
                    'flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-primary-500 border-primary-500 text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50',
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {r.label}
                </button>
              )
            })}
          </div>

          {/* ── Form card ──────────────────────────────────────────── */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6">

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email / Name */}
              <div>
                <label className="label">
                  {selected.useNameField ? 'Username' : 'Email Address'}
                </label>
                <input
                  key={selected.id + '-u'}
                  className="input bg-white"
                  type={selected.useNameField ? 'text' : 'email'}
                  placeholder={selected.placeholder}
                  value={form.emailOrName}
                  onChange={e => setForm(p => ({ ...p, emailOrName: e.target.value }))}
                  required
                  autoFocus
                />
              </div>

              {/* Password */}
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input
                    key={selected.id + '-p'}
                    className="input bg-white pr-11"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPwd(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-sm transition-all duration-150 shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed mt-1"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Signing in…
                  </span>
                ) : 'Login'}
              </button>
            </form>
          </div>

          {/* Sign up */}
          {selected.hasSignup && (
            <p className="text-center text-sm text-slate-500 mt-5">
              New User?{' '}
              <Link to="/patient/signup" className="text-primary-600 font-semibold hover:underline">
                Sign Up
              </Link>
            </p>
          )}

          {/* Back link */}
          <p className="text-center text-xs text-slate-400 mt-4">
            <Link to="/" className="hover:text-primary-500 transition-colors">← Back to Home</Link>
          </p>
          <p className="text-center text-xs text-slate-400 mt-2">
            Platform Admin?{' '}
            <Link to="/superadmin/login" className="hover:text-violet-500 transition-colors">Sign in here →</Link>
          </p>
        </div>
      </div>

    </div>
  )
}
