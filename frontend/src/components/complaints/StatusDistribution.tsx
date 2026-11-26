import type { ComplaintStatus, DashboardStats } from '../../types'
import { formatNumber, statusLabels, statusOrder } from '../../lib/format'

const statusStyles: Record<ComplaintStatus, { dot: string; bar: string }> = {
  pending: { dot: 'bg-amber-500', bar: 'bg-amber-400' },
  in_progress: { dot: 'bg-sky-500', bar: 'bg-sky-400' },
  resolved: { dot: 'bg-emerald-500', bar: 'bg-emerald-400' },
  rejected: { dot: 'bg-rose-500', bar: 'bg-rose-400' },
}

export function StatusDistribution({ stats }: { stats: DashboardStats }) {
  const total = stats.total

  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Distribusi Status</h2>
          <p className="mt-1 text-xs text-body">
            Sebaran tiket berdasarkan status penanganan saat ini.
          </p>
        </div>
        <p className="text-sm text-body">
          Total{' '}
          <span className="font-mono text-lg font-semibold tabular-nums text-ink">
            {formatNumber(total)}
          </span>
        </p>
      </div>

      <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        {statusOrder.map((status) => {
          const value = stats[status]
          const percentage = total > 0 ? (value / total) * 100 : 0

          if (percentage === 0) {
            return null
          }

          return (
            <div
              key={status}
              className={statusStyles[status].bar}
              style={{ width: `${percentage}%` }}
              title={`${statusLabels[status]}: ${value}`}
            />
          )
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-5">
        {statusOrder.map((status) => {
          const value = stats[status]
          const percentage = total > 0 ? Math.round((value / total) * 100) : 0

          return (
            <div
              key={status}
              className="rounded-md border border-line bg-slate-50/60 px-3 py-2.5"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${statusStyles[status].dot}`}
                  aria-hidden="true"
                />
                <p className="text-xs font-medium text-body">{statusLabels[status]}</p>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <p className="font-mono text-lg font-semibold tabular-nums text-ink">
                  {formatNumber(value)}
                </p>
                <p className="text-[11px] tabular-nums text-slate-500">{percentage}%</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
