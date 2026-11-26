import type { UrgencyLevel } from '../../types'

const urgencyStyles: Record<
  UrgencyLevel,
  { label: string; badge: string; dot: string }
> = {
  low: {
    label: 'Rendah',
    badge: 'border-slate-200 bg-slate-50 text-slate-700',
    dot: 'bg-slate-400',
  },
  medium: {
    label: 'Sedang',
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    dot: 'bg-amber-500',
  },
  high: {
    label: 'Tinggi',
    badge: 'border-rose-200 bg-rose-50 text-rose-800',
    dot: 'bg-rose-500',
  },
}

interface UrgencyBadgeProps {
  urgency: UrgencyLevel
  label?: string
  className?: string
}

export function UrgencyBadge({
  urgency,
  label,
  className = '',
}: UrgencyBadgeProps) {
  const style = urgencyStyles[urgency]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold ${style.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {label ?? style.label}
    </span>
  )
}
