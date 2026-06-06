import { cn } from '../../lib/utils.js'

const variants = {
  blue:   'bg-primary-100 text-primary-700',
  teal:   'bg-teal-100 text-teal-700',
  green:  'bg-emerald-100 text-emerald-700',
  red:    'bg-red-100 text-red-700',
  yellow: 'bg-amber-100 text-amber-700',
  purple: 'bg-purple-100 text-purple-700',
  gray:   'bg-slate-100 text-slate-600',
}

const statusVariant = {
  Pending:   'yellow',
  Confirmed: 'blue',
  Completed: 'green',
  Cancelled: 'red',
  Active:    'green',
  Inactive:  'gray',
  'In Stock':'green',
  'Low Stock':'yellow',
  'Out of Stock':'red',
}

export default function Badge({ children, variant, status, className }) {
  const resolvedVariant = variant ?? statusVariant[status] ?? 'gray'
  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold',
      variants[resolvedVariant],
      className,
    )}>
      {children ?? status}
    </span>
  )
}
