import { cn, getInitials } from '../../lib/utils.js'

const sizeMap = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
}

const colorMap = [
  'bg-primary-100 text-primary-700',
  'bg-teal-100 text-teal-700',
  'bg-purple-100 text-purple-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
]

export default function Avatar({ name = '', size = 'md', className }) {
  const initials = getInitials(name)
  const colorIdx = name.charCodeAt(0) % colorMap.length
  return (
    <div className={cn(
      'rounded-full flex items-center justify-center font-bold flex-shrink-0',
      sizeMap[size],
      colorMap[colorIdx],
      className,
    )}>
      {initials || '?'}
    </div>
  )
}
