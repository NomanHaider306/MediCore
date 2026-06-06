import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Clock, Stethoscope, CheckCircle, ChevronRight, AlertCircle, DollarSign, Building2, MapPin } from 'lucide-react'
import { message, Spin, Alert } from 'antd'
import { Mail } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { useAuth } from '../../hooks/useAuth'
import api from '../../services/api'

// ─── Helpers ────────────────────────────────────────────────────────────────

function generateTimeSlots(startHour = 9, endHour = 17, intervalMin = 30) {
  const slots = []
  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += intervalMin) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    }
  }
  return slots
}

const ALL_SLOTS = generateTimeSlots()

// ─── Step indicators ────────────────────────────────────────────────────────

function StepBar({ step }) {
  const steps = [
    { label: 'Hospital',      icon: Building2 },
    { label: 'Choose Doctor', icon: Stethoscope },
    { label: 'Pick Date',     icon: Calendar },
    { label: 'Select Time',   icon: Clock },
    { label: 'Confirm',       icon: CheckCircle },
  ]
  return (
    <div className="flex items-center gap-0 mb-8 overflow-x-auto pb-1">
      {steps.map((s, i) => {
        const Icon = s.icon
        const active    = i === step
        const completed = i < step
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none min-w-0">
            <div className="flex flex-col items-center gap-1 min-w-[52px]">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all flex-shrink-0
                ${completed ? 'bg-primary-600 text-white' : active ? 'bg-primary-50 border-2 border-primary-600 text-primary-600' : 'bg-slate-100 text-slate-400'}`}>
                {completed ? <CheckCircle size={18} /> : <Icon size={18} />}
              </div>
              <span className={`text-xs font-medium text-center leading-tight
                ${active ? 'text-primary-600' : completed ? 'text-primary-500' : 'text-slate-400'}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 mb-4 min-w-[12px] ${completed ? 'bg-primary-400' : 'bg-slate-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Step 0 — Choose Hospital ───────────────────────────────────────────────

function StepHospital({ selected, onSelect }) {
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/api/hospitals')
      .then(r => setHospitals(r.data))
      .catch(() => message.error('Failed to load hospitals'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = hospitals.filter(h =>
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    (h.city ?? '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex justify-center py-16"><Spin size="large" /></div>

  return (
    <div>
      <input
        placeholder="Search by hospital name or city…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="input mb-5 w-full"
      />
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map(h => (
          <button
            key={h.hospitalId}
            onClick={() => onSelect(h)}
            className={`text-left p-4 rounded-xl border-2 transition-all hover:shadow-md
              ${selected?.hospitalId === h.hospitalId
                ? 'border-primary-600 bg-primary-50'
                : 'border-slate-200 bg-white hover:border-primary-300'}`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center text-white flex-shrink-0">
                <Building2 size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 truncate">{h.name}</p>
                <p className="text-xs text-primary-600 font-medium">{h.hospitalType}</p>
                {(h.city || h.address) && (
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 truncate">
                    <MapPin size={11} className="flex-shrink-0" />
                    {[h.city, h.address].filter(Boolean).join(' · ')}
                  </p>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-sm font-bold text-slate-700">{h.doctorCount ?? 0}</span>
                <p className="text-xs text-slate-400">doctors</p>
              </div>
            </div>
            {selected?.hospitalId === h.hospitalId && (
              <div className="mt-2 flex items-center gap-1 text-primary-600 text-xs font-semibold">
                <CheckCircle size={13} /> Selected
              </div>
            )}
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-2 text-center py-10 text-slate-400">No hospitals match your search.</div>
        )}
      </div>
    </div>
  )
}

// ─── Step 1 — Choose Doctor ─────────────────────────────────────────────────

function StepDoctor({ hospitalId, hospitalName, selected, onSelect }) {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!hospitalId) return
    setLoading(true)
    api.get('/api/patient/doctors', { params: { hospitalId } })
      .then(r => setDoctors(r.data))
      .catch(() => message.error('Failed to load doctors'))
      .finally(() => setLoading(false))
  }, [hospitalId])

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialty.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex justify-center py-16"><Spin size="large" /></div>

  if (doctors.length === 0) {
    return (
      <div className="text-center py-12">
        <Stethoscope size={40} className="mx-auto text-slate-300 mb-3" />
        <p className="font-semibold text-slate-600">No doctors available at {hospitalName}</p>
        <p className="text-sm text-slate-400 mt-1">Please go back and choose a different hospital.</p>
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-slate-500 mb-4">
        Doctors at <span className="font-semibold text-slate-700">{hospitalName}</span>
      </p>
      <input
        placeholder="Search by name or specialty…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="input mb-5 w-full"
      />
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map(d => (
          <button
            key={d.doctorId}
            onClick={() => onSelect(d)}
            className={`text-left p-4 rounded-xl border-2 transition-all hover:shadow-md
              ${selected?.doctorId === d.doctorId
                ? 'border-primary-600 bg-primary-50'
                : 'border-slate-200 bg-white hover:border-primary-300'}`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {d.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 truncate">{d.name}</p>
                <p className="text-xs text-primary-600 font-medium">{d.specialty}</p>
                <p className="text-xs text-slate-500 mt-1 truncate">{d.timings || 'Mon–Fri, 9am–5pm'}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-sm font-bold text-emerald-600">${d.consultationFee}</span>
                <p className="text-xs text-slate-400">fee</p>
              </div>
            </div>
            {selected?.doctorId === d.doctorId && (
              <div className="mt-2 flex items-center gap-1 text-primary-600 text-xs font-semibold">
                <CheckCircle size={13} /> Selected
              </div>
            )}
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-2 text-center py-10 text-slate-400">No doctors match your search.</div>
        )}
      </div>
    </div>
  )
}

// ─── Step 2 — Pick Date ─────────────────────────────────────────────────────

function StepDate({ date, onSelect }) {
  const today = new Date()
  const days = []
  for (let i = 1; i <= 21; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    if (d.getDay() !== 0) days.push(d)
    if (days.length === 14) break
  }

  const iso = d => d.toISOString().split('T')[0]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {days.map(d => {
        const v = iso(d)
        const selected = date === v
        return (
          <button
            key={v}
            onClick={() => onSelect(v)}
            className={`p-3 rounded-xl border-2 text-center transition-all hover:shadow-md
              ${selected
                ? 'border-primary-600 bg-primary-50 text-primary-700'
                : 'border-slate-200 bg-white hover:border-primary-300'}`}
          >
            <p className="font-semibold text-sm">{d.toLocaleDateString('en-US', { weekday: 'short' })}</p>
            <p className="text-xl font-bold">{d.getDate()}</p>
            <p className="text-xs text-slate-500">{d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
            {selected && <CheckCircle size={14} className="mx-auto mt-1 text-primary-600" />}
          </button>
        )
      })}
    </div>
  )
}

// ─── Step 3 — Select Time ───────────────────────────────────────────────────

function StepTime({ doctorId, date, time, onSelect }) {
  const [bookedSlots, setBookedSlots] = useState([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    if (!doctorId || !date) return
    setLoading(true)
    api.get(`/api/patient/doctor/${doctorId}/slots`, { params: { date } })
      .then(r => setBookedSlots(r.data.bookedSlots ?? []))
      .catch(() => setBookedSlots([]))
      .finally(() => setLoading(false))
  }, [doctorId, date])

  if (loading) return <div className="flex justify-center py-12"><Spin /></div>

  const available = ALL_SLOTS.filter(s => !bookedSlots.includes(s))
  const booked    = ALL_SLOTS.filter(s => bookedSlots.includes(s))

  return (
    <div>
      {booked.length > 0 && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-sm text-amber-700">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          <span>{booked.length} slot{booked.length > 1 ? 's' : ''} already booked on this date.</span>
        </div>
      )}
      <p className="text-sm font-semibold text-slate-600 mb-3">Available Slots</p>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 mb-6">
        {available.map(s => (
          <button
            key={s}
            onClick={() => onSelect(s)}
            className={`py-2 rounded-lg border-2 text-sm font-medium transition-all
              ${time === s
                ? 'border-primary-600 bg-primary-600 text-white shadow-md'
                : 'border-slate-200 bg-white text-slate-700 hover:border-primary-400 hover:bg-primary-50'}`}
          >
            {s}
          </button>
        ))}
      </div>
      {booked.length > 0 && (
        <>
          <p className="text-sm font-semibold text-slate-400 mb-3">Already Booked</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {booked.map(s => (
              <div key={s} className="py-2 rounded-lg border-2 border-slate-100 bg-slate-50 text-sm text-slate-400 text-center line-through cursor-not-allowed">
                {s}
              </div>
            ))}
          </div>
        </>
      )}
      {available.length === 0 && (
        <div className="text-center py-10">
          <AlertCircle size={40} className="mx-auto text-amber-400 mb-2" />
          <p className="text-slate-600 font-semibold">No available slots on this date.</p>
          <p className="text-sm text-slate-400">Please go back and choose a different date.</p>
        </div>
      )}
    </div>
  )
}

// ─── Step 4 — Confirm ───────────────────────────────────────────────────────

function StepConfirm({ hospital, doctor, date, time, notes, onNotesChange, onSubmit, loading }) {
  return (
    <div className="max-w-md mx-auto">
      <div className="bg-gradient-to-br from-primary-50 to-teal-50 border border-primary-100 rounded-2xl p-5 mb-5 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-primary-100">
          <Building2 size={16} className="text-primary-600" />
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Hospital</p>
            <p className="font-semibold text-slate-800">{hospital.name}</p>
            {hospital.city && <p className="text-xs text-slate-500">{hospital.city}</p>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center text-white font-bold">
            {doctor.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
          </div>
          <div>
            <p className="font-bold text-slate-800">{doctor.name}</p>
            <p className="text-sm text-primary-600">{doctor.specialty}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-primary-100">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Date</p>
            <p className="font-semibold text-slate-700">
              {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Time</p>
            <p className="font-semibold text-slate-700">{time}</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Consultation Fee</p>
            <p className="text-2xl font-bold text-emerald-600">${doctor.consultationFee}
              <span className="text-sm font-normal text-slate-500 ml-1">(fixed)</span>
            </p>
          </div>
        </div>
      </div>

      <div className="mb-5">
        <label className="label">Notes / Reason <span className="text-slate-400 font-normal">(optional)</span></label>
        <textarea
          rows={3}
          value={notes}
          onChange={e => onNotesChange(e.target.value)}
          placeholder="Describe your symptoms or reason for visit…"
          className="input w-full resize-none"
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={loading}
        className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold text-base transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? <Spin size="small" /> : <CheckCircle size={18} />}
        {loading ? 'Booking…' : 'Confirm Booking'}
      </button>
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function BookAppointment() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [step,      setStep]      = useState(0)
  const [hospital,  setHospital]  = useState(null)
  const [doctor,    setDoctor]    = useState(null)
  const [date,      setDate]      = useState('')
  const [time,      setTime]      = useState('')
  const [notes,     setNotes]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const [booked,    setBooked]    = useState(false)

  function handleSelectHospital(h) {
    setHospital(h)
    setDoctor(null)
    setDate('')
    setTime('')
  }

  function handleSelectDoctor(d) {
    setDoctor(d)
    setDate('')
    setTime('')
  }

  function handleSelectDate(d) {
    setDate(d)
    setTime('')
  }

  const canAdvance = [
    !!hospital,
    !!doctor,
    !!date,
    !!time,
  ]

  async function handleSubmit() {
    if (!user) { message.error('Not logged in'); return }
    setLoading(true)
    try {
      const datetime = `${date}T${time}:00`
      await api.post('/api/patient/book', {
        doctorId:    doctor.doctorId,
        patientId:   user.patientId,
        patientName: user.name,
        date:        datetime,
        notes:       notes || null,
      })
      setBooked(true)
      message.success('Appointment booked successfully!')
      setTimeout(() => navigate('/patient/appointments'), 2500)
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Booking failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const titles = [
    'Choose a Hospital',
    'Choose a Doctor',
    'Pick an Appointment Date',
    'Select an Available Time',
    'Confirm Your Booking',
  ]

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Book Appointment"
        subtitle="Select a hospital, then choose your doctor and preferred time"
      />

      <div className="bg-white rounded-2xl shadow-card border border-border p-6">
        <StepBar step={step} />

        <h2 className="text-lg font-bold text-slate-800 mb-5">{titles[step]}</h2>

        {step === 0 && <StepHospital selected={hospital} onSelect={handleSelectHospital} />}
        {step === 1 && (
          <StepDoctor
            hospitalId={hospital?.hospitalId}
            hospitalName={hospital?.name}
            selected={doctor}
            onSelect={handleSelectDoctor}
          />
        )}
        {step === 2 && <StepDate date={date} onSelect={handleSelectDate} />}
        {step === 3 && <StepTime doctorId={doctor?.doctorId} date={date} time={time} onSelect={setTime} />}
        {step === 4 && (
          <>
            {booked && (
              <Alert
                type="success"
                showIcon
                icon={<Mail className="w-4 h-4" />}
                message="Booking confirmed! A confirmation email has been sent to your registered email address."
                className="mb-5"
              />
            )}
            <StepConfirm
              hospital={hospital}
              doctor={doctor}
              date={date}
              time={time}
              notes={notes}
              onNotesChange={setNotes}
              onSubmit={handleSubmit}
              loading={loading || booked}
            />
          </>
        )}

        {step < 4 && (
          <div className="flex justify-between mt-7 pt-5 border-t border-slate-100">
            <button
              onClick={() => setStep(s => s - 1)}
              disabled={step === 0}
              className="px-5 py-2 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 disabled:opacity-40 transition-all"
            >
              Back
            </button>
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={!canAdvance[step]}
              className="px-6 py-2 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 disabled:opacity-40 transition-all flex items-center gap-2"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
        {step === 4 && (
          <div className="flex mt-5 pt-5 border-t border-slate-100">
            <button
              onClick={() => setStep(3)}
              className="px-5 py-2 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-all"
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
