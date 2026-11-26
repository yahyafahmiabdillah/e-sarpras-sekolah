import type { ComplaintLog } from '../../types'
import { formatDateTime } from '../../lib/format'
import { StatusBadge } from '../ui/StatusBadge'

const dotStyles: Record<ComplaintLog['status'], string> = {
  pending: 'bg-amber-500',
  in_progress: 'bg-sky-500',
  resolved: 'bg-emerald-500',
  rejected: 'bg-rose-500',
}

export function Timeline({ logs }: { logs: ComplaintLog[] }) {
  return (
    <ol className="border-l border-line pl-6">
      {logs.map((log) => (
        <li key={log.id} className="relative pb-6 last:pb-0">
          <span
            className={`absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface ${dotStyles[log.status]}`}
            aria-hidden="true"
          />

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={log.status} label={log.status_label} />
            <span className="text-xs text-slate-500">{formatDateTime(log.created_at)}</span>
          </div>

          {log.note ? (
            <p className="mt-2 text-sm leading-6 text-ink">{log.note}</p>
          ) : null}

          <p className="mt-1 text-xs text-body">
            Oleh <span className="font-medium text-ink">{log.user?.name ?? 'Sistem'}</span>
          </p>
        </li>
      ))}
    </ol>
  )
}
