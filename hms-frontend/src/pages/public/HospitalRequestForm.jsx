import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Form, Input, InputNumber, Select, Spin } from 'antd'
import { AlertCircle, Send, CheckCircle2 } from 'lucide-react'
import { submitHospitalRequest } from '../../services/api.js'

const CNIC_REGEX = /^\d{5}-\d{7}-\d{1}$/

function formatCNICInput(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 13)
  if (digits.length <= 5) return digits
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`
}

export default function HospitalRequestForm() {
  const [form] = Form.useForm()
  const [cnic, setCnic] = useState('')
  const [justification, setJustification] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

  const cnicValid = CNIC_REGEX.test(cnic)

  async function onFinish(values) {
    setError('')
    if (!cnicValid) { setError('CNIC must be in format XXXXX-XXXXXXX-X'); return }
    if ((values.justification ?? '').length < 50) { setError('Justification must be at least 50 characters'); return }

    setLoading(true)
    try {
      const { data } = await submitHospitalRequest({
        hospitalName: values.hospitalName,
        hospitalType: values.hospitalType,
        bedCapacity: values.bedCapacity,
        yearsOperating: values.yearsOperating ?? 0,
        licenseNumber: values.licenseNumber,
        address: values.address,
        city: values.city,
        country: values.country ?? 'Pakistan',
        phone: values.phone,
        requesterName: values.requesterName,
        requesterEmail: values.requesterEmail,
        requesterCNIC: cnic,
        justification: values.justification,
      })
      setSuccess({
        hospitalName: values.hospitalName,
        email: values.requesterEmail,
        requestId: data.requestId,
      })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Submission failed. Please try again.')
    } finally { setLoading(false) }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-10 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Application Submitted!</h1>
          <p className="text-slate-600 mt-3 text-sm leading-relaxed">
            We&apos;ve received your request for <strong>{success.hospitalName}</strong>.
            You&apos;ll receive an email at <strong>{success.email}</strong> within 2–3 business days.
          </p>
          <p className="mt-4 text-sm font-mono text-sky-600 bg-sky-50 rounded-lg py-2 px-3">
            Reference: REQ-{success.requestId}
          </p>
          <Link to="/" className="inline-block mt-6 btn-primary">Return to MediCore</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-[750px] mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-sky-600">MediCore</Link>
          <h1 className="text-3xl font-bold text-slate-800 mt-4">Join the MediCore Network</h1>
          <p className="text-slate-500 mt-2">Submit your hospital for review. Our team verifies all applications within 2–3 business days.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 mb-8">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              To ensure platform integrity, we verify your Government License Number and CNIC before approval.
              False information will result in permanent rejection.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
          )}

          <Form form={form} layout="vertical" onFinish={onFinish}
            initialValues={{ country: 'Pakistan', hospitalType: 'Private', yearsOperating: 0 }}>

            <h3 className="text-sm font-semibold text-slate-800 mb-4">About Your Hospital</h3>
            <Form.Item name="hospitalName" label="Hospital Name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="hospitalType" label="Hospital Type" rules={[{ required: true }]}>
              <Select options={['Public','Private','NGO','Teaching'].map(v => ({ value: v, label: v }))} />
            </Form.Item>
            <div className="grid md:grid-cols-2 gap-4">
              <Form.Item name="bedCapacity" label="Bed Capacity" rules={[{ required: true }]}>
                <InputNumber className="w-full" min={5} max={10000} />
              </Form.Item>
              <Form.Item name="yearsOperating" label="Years Operating" extra="Enter 0 if less than 1 year">
                <InputNumber className="w-full" min={0} max={200} />
              </Form.Item>
            </div>
            <Form.Item name="licenseNumber" label="Government License Number" rules={[{ required: true }]}
              extra="Official hospital registration/license number issued by the relevant authority">
              <Input />
            </Form.Item>

            <h3 className="text-sm font-semibold text-slate-800 mb-4 mt-8">Location</h3>
            <Form.Item name="address" label="Full Address" rules={[{ required: true }]}>
              <Input.TextArea rows={2} />
            </Form.Item>
            <div className="grid md:grid-cols-2 gap-4">
              <Form.Item name="city" label="City" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="country" label="Country">
                <Input />
              </Form.Item>
            </div>
            <Form.Item name="phone" label="Hospital Phone Number">
              <Input />
            </Form.Item>

            <h3 className="text-sm font-semibold text-slate-800 mb-4 mt-8">Your Information</h3>
            <Form.Item name="requesterName" label="Your Full Name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="requesterEmail" label="Your Email Address" rules={[{ required: true, type: 'email' }]}
              extra="We'll send approval/rejection notifications here">
              <Input type="email" />
            </Form.Item>
            <Form.Item label="Your CNIC Number" required
              extra="Format: XXXXX-XXXXXXX-X">
              <div className="relative">
                <Input value={cnic} onChange={e => setCnic(formatCNICInput(e.target.value))}
                  placeholder="12345-1234567-1" maxLength={15} />
                {cnic.length > 0 && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm">
                    {cnicValid ? '✓' : '✗'}
                  </span>
                )}
              </div>
            </Form.Item>

            <h3 className="text-sm font-semibold text-slate-800 mb-4 mt-8">Why MediCore?</h3>
            <Form.Item name="justification" label="Justification" rules={[{ required: true, min: 50 }]}>
              <Input.TextArea rows={4} maxLength={2000}
                placeholder="Tell us about your hospital, the services you provide, and why you'd like to join the MediCore platform..."
                onChange={e => setJustification(e.target.value)} />
            </Form.Item>
            <p className={`text-xs -mt-2 mb-6 ${justification.length >= 50 ? 'text-green-600' : 'text-slate-400'}`}>
              {justification.length} / 50 minimum characters
            </p>

            <button type="submit" disabled={loading || !cnicValid}
              className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-all">
              {loading ? <Spin size="small" /> : <Send className="w-5 h-5" />}
              {loading ? 'Submitting…' : 'Submit Application'}
            </button>
          </Form>
        </div>
      </div>
    </div>
  )
}
