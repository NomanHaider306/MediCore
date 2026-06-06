import { cn } from '../../lib/utils.js'
import { TrendingUp, TrendingDown } from 'lucide-react'

export default function StatCard({ icon: Icon, label, value, trend, trendLabel, color = 'blue', className }) {
  const colorMap = {
    blue:   { bg: 'bg-primary-100', text: 'text-primary-600' },
    teal:   { bg: 'bg-teal-100',    text: 'text-teal-600' },
    green:  { bg: 'bg-emerald-100', text: 'text-emerald-600' },
    purple: { bg: 'bg-purple-100',  text: 'text-purple-600' },
    amber:  { bg: 'bg-amber-100',   text: 'text-amber-600' },
    red:    { bg: 'bg-red-100',     text: 'text-red-600' },
  }
  const { bg, text } = colorMap[color] ?? colorMap.blue
  const isPositive = trend > 0

  return (
    <div className={cn('card flex items-start gap-4', className)}>
      <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0', bg)}>
        <Icon className={cn('w-6 h-6', text)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">{label}</p>
        <p className="text-2xl font-bold text-slate-900 truncate">{value}</p>
        {trend !== undefined && (
          <div className={cn('flex items-center gap-1 mt-1 text-xs font-medium', isPositive ? 'text-emerald-600' : 'text-red-500')}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{isPositive ? '+' : ''}{trend}%</span>
            {trendLabel && <span className="text-slate-400 font-normal">{trendLabel}</span>}
          </div>
        )}
      </div>
    </div>
  )
}
