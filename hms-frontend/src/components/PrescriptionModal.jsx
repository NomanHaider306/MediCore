import { useRef } from 'react'
import { Modal, Button } from 'antd'
import { DownloadCloud } from 'lucide-react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

function formatPrescriptionDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yy = String(d.getFullYear()).slice(-2)
  return `${dd}/${mm}/${yy}`
}

export default function PrescriptionModal({ visible, onClose, appointment, doctor }) {
  const prescriptionRef = useRef(null)

  const handleDownload = async () => {
    const element = prescriptionRef.current
    if (!element) return
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width
    pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight)
    const safeName = (appointment?.patientName ?? 'Patient').replace(/\s+/g, '_')
    pdf.save(`Prescription_${safeName}_${appointment?.date?.split(' ')[0] ?? 'date'}.pdf`)
  }

  if (!appointment || !doctor) return null

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      width={680}
      footer={null}
      title={null}
    >
      <div
        ref={prescriptionRef}
        id="prescription-slip"
        className="bg-white p-8 border border-slate-200 rounded-xl"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-sky-600 text-2xl font-bold">MEDICORE</h1>
            <p className="text-slate-400 text-sm mt-1">Delivering Healthcare Excellence</p>
          </div>
          <div className="text-right text-xs text-slate-400">
            <p className="font-semibold text-slate-600">MediCore Hospital</p>
            <p>123 Health Avenue, Medical City</p>
            <p>+92 300 1234567</p>
          </div>
        </div>

        <div className="border-t-2 border-sky-500 my-4" />

        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-semibold tracking-widest text-slate-500 uppercase">Prescription</span>
          <span className="text-sm text-slate-600">Date: {formatPrescriptionDate(appointment.date)}</span>
        </div>

        <div className="border-t border-slate-200 my-4" />

        <div className="grid grid-cols-2 gap-4 text-sm text-slate-700 mb-4">
          <div>
            <p><span className="text-slate-500">Patient:</span> {appointment.patientName}</p>
            <p className="mt-1"><span className="text-slate-500">Doctor:</span> Dr. {doctor.name}</p>
          </div>
          <div>
            <p><span className="text-slate-500">Appointment #</span>{appointment.appointmentId}</p>
            <p className="mt-1"><span className="text-slate-500">Specialty:</span> {doctor.specialty}</p>
          </div>
        </div>

        <div className="border-t border-slate-200 my-4" />

        <p className="text-5xl font-bold text-teal-500 font-serif mb-2">Rx</p>
        <div className="text-slate-800 text-sm leading-7 whitespace-pre-wrap mt-2 min-h-[80px]">
          {appointment.notes || 'No prescription notes recorded.'}
        </div>

        <div className="border-t border-dashed border-slate-300 mt-6 pt-4 flex justify-between text-xs text-slate-500">
          <div>
            <p>Doctor&apos;s Signature: _______________</p>
            <p className="mt-2">{doctor.name} | {doctor.specialty}</p>
          </div>
          <div className="text-right">
            <p>MediCore Hospital</p>
            <p>medicore.health</p>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <Button onClick={onClose}>Close</Button>
        <Button type="primary" icon={<DownloadCloud className="w-4 h-4" />} onClick={handleDownload}>
          Download PDF
        </Button>
      </div>
    </Modal>
  )
}
