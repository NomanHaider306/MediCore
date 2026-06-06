import { useState, useEffect } from 'react'
import { Pill, AlertTriangle, CheckCircle2, Package, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import StatCard from '../../components/ui/StatCard.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Badge from '../../components/ui/Badge.jsx'
import { formatDate, formatCurrency } from '../../lib/utils.js'
import api from '../../services/api.js'
import { sessionHospitalParams } from '../../lib/adminHospital.js'

export default function PharmacistDashboard() {
  const { user } = useAuth()
  const [meds, setMeds]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/pharmacist/inventory', { params: sessionHospitalParams() })
      .then(({ data }) => setMeds(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const total    = meds.length
  const low      = meds.filter(m => m.quantity > 0 && m.quantity <= 10)
  const outOfStock = meds.filter(m => m.quantity === 0)
  const expiring = meds.filter(m => {
    const days = (new Date(m.expiryDate) - new Date()) / 86400000
    return days >= 0 && days <= 30
  })

  return (
    <div>
      <PageHeader
        title={`Pharmacy, ${user?.name ?? 'Pharmacist'} 👋`}
        subtitle="Monitor your inventory and stock levels."
        action={
          <Link to="/pharmacist/inventory" className="btn-primary">
            <Package className="w-4 h-4" /> Manage Inventory
          </Link>
        }
      />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Pill}          label="Total Medicines"  value={total}              color="blue" />
        <StatCard icon={AlertTriangle} label="Low Stock"        value={low.length}         color="amber" />
        <StatCard icon={CheckCircle2}  label="Out of Stock"     value={outOfStock.length}  color="red" />
        <StatCard icon={Package}       label="Expiring (30d)"   value={expiring.length}    color="purple" />
      </div>

      {/* Alerts */}
      {(low.length > 0 || outOfStock.length > 0) && (
        <div className="grid md:grid-cols-2 gap-5 mb-6">
          {low.length > 0 && (
            <div className="card border-l-4 border-amber-400 bg-amber-50">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-amber-800">Low Stock Alert</h3>
              </div>
              <div className="space-y-2">
                {low.slice(0, 4).map(m => (
                  <div key={m.medicineId} className="flex justify-between text-sm">
                    <span className="text-amber-800 font-medium">{m.name}</span>
                    <span className="text-amber-600 font-bold">{m.quantity} left</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {outOfStock.length > 0 && (
            <div className="card border-l-4 border-red-400 bg-red-50">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h3 className="font-bold text-red-800">Out of Stock</h3>
              </div>
              <div className="space-y-2">
                {outOfStock.slice(0, 4).map(m => (
                  <div key={m.medicineId} className="flex justify-between text-sm">
                    <span className="text-red-800 font-medium">{m.name}</span>
                    <span className="badge-red">0 units</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent inventory */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900">Recent Medicines</h3>
          <Link to="/pharmacist/inventory" className="text-primary-500 text-sm font-medium hover:underline flex items-center gap-1">
            Full Inventory <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-slate-400 uppercase tracking-wide border-b border-border">
                <th className="pb-2 text-left font-semibold">Medicine</th>
                <th className="pb-2 text-right font-semibold">Qty</th>
                <th className="pb-2 text-right font-semibold">Price</th>
                <th className="pb-2 text-right font-semibold">Expiry</th>
                <th className="pb-2 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-6 text-slate-400">Loading…</td></tr>
              ) : meds.slice(0, 6).map(m => (
                <tr key={m.medicineId} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 font-medium text-slate-800">{m.name}</td>
                  <td className="py-3 text-right text-slate-600">{m.quantity}</td>
                  <td className="py-3 text-right text-emerald-600 font-medium">{formatCurrency(m.price)}</td>
                  <td className="py-3 text-right text-slate-500">{formatDate(m.expiryDate)}</td>
                  <td className="py-3 text-right">
                    <Badge status={m.quantity === 0 ? 'Out of Stock' : m.quantity <= 10 ? 'Low Stock' : 'In Stock'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
