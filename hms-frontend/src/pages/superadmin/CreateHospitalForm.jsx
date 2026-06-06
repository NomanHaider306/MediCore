import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Input, InputNumber, Select, message } from 'antd'
import { Building2 } from 'lucide-react'
import { createHospital, getUnassignedAdmins } from '../../services/api.js'

export default function CreateHospitalForm() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [admins, setAdmins] = useState([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    getUnassignedAdmins().then(({ data }) => setAdmins(data)).catch(() => {})
  }, [])

  async function onFinish(values) {
    setSubmitting(true)
    try {
      const { data } = await createHospital({
        name: values.name,
        licenseNumber: values.licenseNumber,
        hospitalType: values.hospitalType,
        address: values.address,
        city: values.city,
        country: values.country ?? 'Pakistan',
        phone: values.phone,
        email: values.email,
        bedCapacity: values.bedCapacity,
      })
      message.success('Hospital created and live!')
      navigate(`/superadmin/hospitals/${data.hospitalId}`)
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to create hospital')
    } finally { setSubmitting(false) }
  }

  const Section = ({ title, children }) => (
    <div className="mb-8">
      <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4 pb-2 border-b border-slate-100">{title}</h3>
      {children}
    </div>
  )

  return (
    <div className="max-w-[700px] mx-auto animate-fade-in">
      <h1 className="text-2xl font-semibold text-slate-800 mb-6">Create Hospital</h1>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ country: 'Pakistan', hospitalType: 'Private' }}>
          <Section title="Hospital Identity">
            <Form.Item name="name" label="Hospital Name" rules={[{ required: true }]}>
              <Input placeholder="City General Hospital" />
            </Form.Item>
            <Form.Item name="licenseNumber" label="License Number" rules={[{ required: true }]}>
              <Input placeholder="GOV-LIC-2024-XXXXX" />
            </Form.Item>
            <Form.Item name="hospitalType" label="Hospital Type" rules={[{ required: true }]}>
              <Select options={['Public','Private','NGO','Teaching'].map(v => ({ value: v, label: v }))} />
            </Form.Item>
          </Section>

          <Section title="Location & Contact">
            <Form.Item name="address" label="Address">
              <Input.TextArea rows={2} />
            </Form.Item>
            <div className="grid grid-cols-2 gap-4">
              <Form.Item name="city" label="City" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="country" label="Country">
                <Input />
              </Form.Item>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Form.Item name="phone" label="Phone">
                <Input />
              </Form.Item>
              <Form.Item name="email" label="Email">
                <Input type="email" />
              </Form.Item>
            </div>
          </Section>

          <Section title="Capacity">
            <Form.Item name="bedCapacity" label="Bed Capacity" rules={[{ required: true }]}>
              <InputNumber className="w-full" min={5} max={10000} />
            </Form.Item>
          </Section>

          <Section title="Assign Admin (Optional)">
            <Form.Item name="adminId" label="Admin">
              <Select allowClear placeholder="Select unassigned admin"
                options={admins.map(a => ({ value: a.adminId, label: a.name }))} />
            </Form.Item>
            <p className="text-xs text-slate-400 -mt-2">You can also assign an admin later from the hospital detail page.</p>
          </Section>

          <button type="submit" disabled={submitting}
            className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50">
            <Building2 className="w-5 h-5" />
            {submitting ? 'Creating…' : 'Create Hospital & Go Live'}
          </button>
        </Form>
      </div>
    </div>
  )
}
