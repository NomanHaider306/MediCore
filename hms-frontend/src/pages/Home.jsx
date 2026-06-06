import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Heart, Menu, X, ArrowRight, Play, CheckCircle2,
  Users, CalendarDays, TrendingUp, Shield, Activity,
  Pill, UserCog, Star,
  Stethoscope, Clock, Globe, Award, Phone, Mail, MapPin,
  BarChart3, Bell, Zap,
} from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ─── DATA ─────────────────────────────────────────────────────── */

const navLinks = [
  { label: 'Home',     href: '#home' },
  { label: 'About',    href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Contact',  href: '#contact' },
]

const stats = [
  { value: '12K+', label: 'Active Patients',    icon: Users },
  { value: '99.9%', label: 'System Uptime',     icon: Activity },
  { value: '350+',  label: 'Appointments/Day',  icon: CalendarDays },
  { value: '48+',   label: 'Specialist Doctors',icon: Stethoscope },
]

const features = [
  {
    icon: CalendarDays, color: 'text-primary-500', bg: 'bg-primary-50',
    title: 'Smart Scheduling',
    desc: 'Intelligent appointment booking with real-time availability, automated reminders, and conflict detection.',
  },
  {
    icon: BarChart3, color: 'text-teal-500', bg: 'bg-teal-50',
    title: 'Analytics & Reports',
    desc: 'Deep insights into revenue, patient volume, and performance — all in beautiful, actionable dashboards.',
  },
  {
    icon: Pill, color: 'text-amber-500', bg: 'bg-amber-50',
    title: 'Pharmacy Management',
    desc: 'Full inventory tracking, expiry alerts, and prescription management for seamless pharmacy operations.',
  },
  {
    icon: Shield, color: 'text-purple-500', bg: 'bg-purple-50',
    title: 'Role-Based Security',
    desc: 'Granular access control for every staff role — admins, doctors, nurses, pharmacists, and receptionists.',
  },
  {
    icon: Bell, color: 'text-rose-500', bg: 'bg-rose-50',
    title: 'Smart Notifications',
    desc: 'Proactive alerts for appointments, low medicine stock, pending actions, and critical patient events.',
  },
  {
    icon: Zap, color: 'text-emerald-500', bg: 'bg-emerald-50',
    title: 'Lightning Fast',
    desc: 'Built for speed — instant record retrieval, real-time updates, and a snappy interface across all devices.',
  },
]

const steps = [
  { num: '01', title: 'Create Your Account', desc: 'Sign up as a patient or get onboarded by your hospital administrator. Setup takes under 2 minutes.', icon: Users },
  { num: '02', title: 'Book an Appointment', desc: 'Browse available doctors by specialty, view timings, and instantly book the slot that works for you.', icon: CalendarDays },
  { num: '03', title: 'Receive Care', desc: 'Attend your appointment, get diagnoses and prescriptions — all recorded securely in your health record.', icon: Stethoscope },
  { num: '04', title: 'Track & Follow Up', desc: 'Monitor your health history, medication, and upcoming appointments from your personal dashboard.', icon: Activity },
]

const testimonials = [
  { name: 'Dr. Sarah Mitchell', role: 'Chief of Cardiology', quote: 'MediCore has transformed how we manage our department. Appointment scheduling and patient records are now seamlessly integrated.', rating: 5 },
  { name: 'James Okafor',       role: 'Hospital Administrator', quote: 'The revenue reports and staff management tools alone saved us hours each week. Outstanding system.', rating: 5 },
  { name: 'Priya Sharma',       role: 'Patient', quote: "Booking appointments online and getting reminders is so convenient. I can see my full health history in one place.", rating: 5 },
]

/* ─── SUB-COMPONENTS ────────────────────────────────────────────── */

function Navbar({ scrolled }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className={cn(
      'fixed top-0 inset-x-0 z-50 transition-all duration-300',
      scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm border-b border-border' : 'bg-transparent',
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center shadow-glow">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">MediCore</span>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <a key={l.href} href={l.href}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-primary-50 transition-all">
                {l.label}
              </a>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <button onClick={() => navigate('/login')}
              className="text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors px-3 py-2">
              Sign In
            </button>
            <button onClick={() => navigate('/patient/signup')}
              className="btn-primary text-sm">
              Get Started <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile menu */}
          <button className="md:hidden p-2 rounded-lg" onClick={() => setOpen(o => !o)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden bg-white border-t border-border px-4 py-4 space-y-1 shadow-lg">
          {navLinks.map(l => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-600">
              {l.label}
            </a>
          ))}
          <div className="pt-3 space-y-2 border-t border-border mt-3">
            <button onClick={() => navigate('/login')}
              className="w-full text-sm font-medium text-slate-700 hover:text-primary-600 py-2">
              Sign In
            </button>
            <button onClick={() => navigate('/patient/signup')}
              className="w-full btn-primary justify-center">
              Get Started
            </button>
          </div>
        </div>
      )}
    </header>
  )
}

function HeroSection() {
  const navigate = useNavigate()
  return (
    <section id="home" className="relative min-h-screen flex items-center overflow-hidden pt-16">
      {/* Background gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary-100 to-teal-100 blur-3xl opacity-60" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-purple-100 to-pink-100 blur-3xl opacity-40" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-primary-50 to-teal-50 blur-3xl opacity-30" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div className="animate-fade-up ml-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-sm font-medium mb-6">
              <Heart className="w-3.5 h-3.5" />
              MediCore — Hospital Management System
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
              Modern Care,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-teal-500">
                Smarter
              </span>{' '}
              Management
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed mb-8 max-w-xl">
              MediCore brings doctors, patients, pharmacists, and admins onto one powerful platform — streamlining every aspect of hospital operations.
            </p>
            <div className="flex flex-wrap gap-4 mb-10">
              <button onClick={() => navigate('/login')}
                className="btn-primary-lg shadow-glow">
                Sign In <ArrowRight className="w-5 h-5" />
              </button>
              <button onClick={() => navigate('/patient/signup')}
                className="btn-outline-lg">
                <Play className="w-4 h-4 fill-current" /> Create Account
              </button>
            </div>
            <div className="flex flex-wrap gap-5 text-sm text-slate-500">
              {['Free setup', 'HIPAA-ready', 'All roles supported', '24/7 access'].map(t => (
                <div key={t} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {t}
                </div>
              ))}
            </div>
            <div className="mt-8 p-4 rounded-xl bg-violet-50 border border-violet-100 max-w-xl">
              <p className="text-sm text-slate-700">
                Are you a hospital administrator?{' '}
                <button onClick={() => navigate('/request-hospital')}
                  className="text-violet-600 font-semibold hover:underline">
                  Request to join MediCore →
                </button>
              </p>
            </div>
          </div>

          {/* Right – floating dashboard card mockup */}
          <div className="hidden lg:flex items-center justify-center animate-float mb-10">
            <div className="relative w-full max-w-md">
              {/* Main card */}
              <div className="bg-white rounded-3xl shadow-2xl border border-border p-6 relative z-10">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Today's Overview</p>
                    <p className="font-bold text-slate-900 text-lg">Dashboard</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs text-emerald-600 font-medium">Live</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {[
                    { label: 'Appointments', val: '48', color: 'bg-primary-50 text-primary-600', Icon: CalendarDays },
                    { label: 'Patients',     val: '312', color: 'bg-teal-50 text-teal-600',      Icon: Users },
                    { label: 'Revenue',      val: '$8.4K',color:'bg-emerald-50 text-emerald-600',Icon: TrendingUp },
                    { label: 'Doctors',      val: '12',  color: 'bg-purple-50 text-purple-600',  Icon: UserCog },
                  ].map(({ label, val, color, Icon }) => (
                    <div key={label} className={cn('rounded-2xl p-3.5', color)}>
                      <Icon className="w-4 h-4 mb-2 opacity-70" />
                      <p className="text-xl font-bold">{val}</p>
                      <p className="text-xs opacity-70 mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>
                {/* Mini bar chart */}
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-medium text-slate-500 mb-3">Weekly Appointments</p>
                  <div className="flex items-end gap-1.5 h-14">
                    {[60, 80, 55, 90, 70, 95, 75].map((h, i) => (
                      <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-primary-500 to-teal-400 opacity-80 transition-all"
                        style={{ height: `${h}%` }} />
                    ))}
                  </div>
                  <div className="flex justify-between mt-1.5">
                    {['M','T','W','T','F','S','S'].map(d => (
                      <span key={d} className="text-[10px] text-slate-400 flex-1 text-center">{d}</span>
                    ))}
                  </div>
                </div>
              </div>
              {/* Floating badges */}
              <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-lg border border-border p-3 flex items-center gap-2 z-20">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Appointment Confirmed</p>
                  <p className="text-[10px] text-slate-400">2 mins ago</p>
                </div>
              </div>
              <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-lg border border-border p-3 flex items-center gap-2 z-20">
                <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Pill className="w-4 h-4 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Low Stock Alert</p>
                  <p className="text-[10px] text-slate-400">Paracetamol · 5 left</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function StatsSection() {
  return (
    <section className="py-16 bg-white border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-3">
                <Icon className="w-6 h-6 text-primary-500" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function AboutSection() {
  return (
    <section id="about" className="section bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-teal-600 text-sm font-medium mb-5">
              <Award className="w-3.5 h-3.5" /> About MediCore
            </div>
            <h2 className="text-4xl font-bold text-slate-900 mb-5">Built for modern hospitals, loved by care teams</h2>
            <p className="text-slate-500 text-lg leading-relaxed mb-6">
              MediCore is an all-in-one Hospital Management System that digitises every touchpoint — from patient registration and appointment scheduling to pharmacy management and revenue reporting.
            </p>
            <p className="text-slate-500 leading-relaxed mb-8">
              With role-specific dashboards for admins, doctors, pharmacists, receptionists, and patients, every stakeholder gets exactly the tools they need — nothing more, nothing less.
            </p>
            <div className="space-y-3">
              {[
                'Complete patient lifecycle management',
                'Real-time appointment booking & tracking',
                'Revenue analytics & financial reporting',
                'Integrated pharmacy & inventory control',
              ].map(item => (
                <div key={item} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-teal-600" />
                  </div>
                  <span className="text-slate-700 text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Clock,       label: 'Saves Time',    val: '40%',  bg: 'bg-primary-500', desc: 'Reduction in administrative time' },
              { icon: Users,       label: 'Patient Sat.',  val: '96%',  bg: 'bg-teal-500',    desc: 'Average satisfaction score' },
              { icon: TrendingUp,  label: 'Revenue Up',    val: '23%',  bg: 'bg-purple-500',  desc: 'Avg. revenue increase year 1' },
              { icon: Globe,       label: 'Hospitals',     val: '150+', bg: 'bg-emerald-500', desc: 'Trusting MediCore worldwide' },
            ].map(({ icon: Icon, label, val, bg, desc }) => (
              <div key={label} className="card text-center">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3', bg)}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-3xl font-extrabold text-slate-900">{val}</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{label}</p>
                <p className="text-xs text-slate-400 mt-1 leading-tight">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ServicesSection() {
  return (
    <section id="services" className="section bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-primary-500 font-semibold text-sm uppercase tracking-widest text-center mb-2">Features</p>
        <h2 className="section-title">Everything your hospital needs</h2>
        <p className="section-subtitle">
          One platform to handle patient care, staff management, pharmacy, and financials — fully integrated and beautifully designed.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, color, bg, title, desc }) => (
            <div key={title} className="card-hover group">
              <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110', bg)}>
                <Icon className={cn('w-6 h-6', color)} />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorksSection() {
  return (
    <section className="section bg-gradient-to-b from-primary-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-primary-500 font-semibold text-sm uppercase tracking-widest text-center mb-2">Simple Process</p>
        <h2 className="section-title">How MediCore Works</h2>
        <p className="section-subtitle">From registration to care, everything flows seamlessly in four easy steps.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-10 left-[14%] right-[14%] h-px bg-gradient-to-r from-primary-200 via-teal-200 to-primary-200" />
          {steps.map(({ num, title, desc, icon: Icon }, i) => (
            <div key={num} className="relative text-center">
              <div className="w-20 h-20 rounded-2xl bg-white border-2 border-primary-100 shadow-card flex flex-col items-center justify-center mx-auto mb-5 relative z-10">
                <Icon className="w-7 h-7 text-primary-500 mb-1" />
                <span className="text-[10px] font-bold text-primary-300 uppercase tracking-widest">{num}</span>
              </div>
              <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}


function TestimonialsSection() {
  return (
    <section className="section bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-primary-400 font-semibold text-sm uppercase tracking-widest text-center mb-2">Testimonials</p>
        <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">Trusted by care professionals</h2>
        <p className="text-lg text-slate-400 text-center max-w-2xl mx-auto mb-12">
          Hospitals and clinics around the world rely on MediCore to deliver better patient outcomes.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map(({ name, role, quote, rating }) => (
            <div key={name} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
              <div className="flex mb-4">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-current" />
                ))}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-5">"{quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{name}</p>
                  <p className="text-xs text-slate-400">{role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactSection() {
  return (
    <section id="contact" className="section bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <p className="text-primary-500 font-semibold text-sm uppercase tracking-widest mb-2">Contact Us</p>
            <h2 className="text-4xl font-bold text-slate-900 mb-5">Get in touch</h2>
            <p className="text-slate-500 leading-relaxed mb-8">
              Have questions about MediCore? Our team is ready to help you get set up and running smoothly.
            </p>
            <div className="space-y-4">
              {[
                { icon: Phone, label: 'Phone',   val: '+1 (212) 555-0123' },
                { icon: Mail,  label: 'Email',   val: 'support@medicore.health' },
                { icon: MapPin,label: 'Address', val: '123 Health Ave, New York, NY 10001' },
              ].map(({ icon: Icon, label, val }) => (
                <div key={label} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary-500" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-medium">{label}</p>
                    <p className="text-slate-800 font-medium text-sm">{val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 className="font-bold text-slate-900 mb-5">Send us a message</h3>
            <form className="space-y-4" onSubmit={e => e.preventDefault()}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">First Name</label>
                  <input className="input" placeholder="John" />
                </div>
                <div>
                  <label className="label">Last Name</label>
                  <input className="input" placeholder="Doe" />
                </div>
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" placeholder="john@hospital.com" />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea className="input resize-none h-28" placeholder="How can we help?" />
              </div>
              <button className="btn-primary w-full justify-center">
                Send Message <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  const navigate = useNavigate()
  return (
    <section className="py-20 bg-gradient-to-br from-primary-600 to-teal-600 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-white/5 blur-3xl" />
      </div>
      <div className="relative max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-5">
          Ready to modernise your hospital?
        </h2>
        <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
          Join hundreds of healthcare facilities already using MediCore to deliver better care, faster.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => navigate('/login')}
            className="px-8 py-4 bg-white text-primary-600 font-bold rounded-xl hover:shadow-xl transition-all text-base">
            Sign In to MediCore <ArrowRight className="w-5 h-5 inline ml-1" />
          </button>
          <button onClick={() => navigate('/patient/signup')}
            className="px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-all text-base">
            Create Patient Account
          </button>
        </div>
        <p className="text-primary-200 text-sm mt-5">No credit card required · Free setup · Cancel anytime</p>
      </div>
    </section>
  )
}

function Footer() {
  const navigate = useNavigate()
  return (
    <footer className="bg-slate-900 text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 p-5 rounded-2xl bg-slate-800/60 border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-white text-sm">For Hospitals</p>
            <p className="text-sm mt-1">Want to bring your hospital onto MediCore? Submit a request.</p>
          </div>
          <button onClick={() => navigate('/request-hospital')}
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-lg transition-all whitespace-nowrap">
            Request to Join →
          </button>
        </div>
        <div className="grid md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-white text-lg">MediCore</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs">
              An all-in-one hospital management system to streamline patient care, staff operations, and financial performance.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white text-sm mb-3">Platform</p>
            <ul className="space-y-2 text-sm">
              {['Appointments', 'Patient Records', 'Pharmacy', 'Revenue Reports'].map(i => (
                <li key={i}><a href="#" className="hover:text-primary-400 transition-colors">{i}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white text-sm mb-3">Company</p>
            <ul className="space-y-2 text-sm">
              {['About Us', 'Privacy Policy', 'Terms of Service', 'Contact'].map(i => (
                <li key={i}><a href="#" className="hover:text-primary-400 transition-colors">{i}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p>© 2026 MediCore. All rights reserved.</p>
          <p>Built with care for healthcare professionals.</p>
        </div>
      </div>
    </footer>
  )
}

/* ─── MAIN PAGE ─────────────────────────────────────────────────── */

export default function Home() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen">
      <Navbar scrolled={scrolled} />
      <HeroSection />
      <StatsSection />
      <AboutSection />
      <ServicesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <ContactSection />
      <CTASection />
      <Footer />
    </div>
  )
}
