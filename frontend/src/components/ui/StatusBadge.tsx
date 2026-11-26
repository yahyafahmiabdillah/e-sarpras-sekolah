import type { ComplaintStatus } from '../../types'
import { statusLabels } from '../../lib/format'

const statusStyles: Record<
  ComplaintStatus,
  { badge: string; dot: string }
> = {
  pending: {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    dot: 'bg-amber-500',
  },
  in_progress: {
    badge: 'border-sky-200 bg-sky-50 text-sky-800',
    dot: 'bg-sky-500',
  },
  resolved: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-500',
  },
  rejected: {
    badge: 'border-rose-200 bg-rose-50 text-rose-800',
    dot: 'bg-rose-500',
  },
}

interface StatusBadgeProps {
  status: ComplaintStatus
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className = '' }: StatusBadgeProps) {
  const style = statusStyles[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold ${style.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {label ?? statusLabels[status]}
    </span>
  )
}
