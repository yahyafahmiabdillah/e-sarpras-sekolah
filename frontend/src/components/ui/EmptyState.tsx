import type { ReactNode } from 'react'
import { ClipboardList, type LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description: string
  icon?: LucideIcon
  action?: ReactNode
}

export function EmptyState({
  title,
  description,
  icon: Icon = ClipboardList,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-surface px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-slate-50 text-slate-500">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-body">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
