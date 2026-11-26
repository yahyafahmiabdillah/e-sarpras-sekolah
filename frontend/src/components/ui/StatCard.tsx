import type { LucideIcon } from 'lucide-react'

type StatTone = 'brand' | 'amber' | 'sky' | 'emerald' | 'rose'

const toneStyles: Record<StatTone, string> = {
  brand: 'border-teal-100 bg-teal-50 text-brand',
  amber: 'border-amber-100 bg-amber-50 text-amber-700',
  sky: 'border-sky-100 bg-sky-50 text-sky-700',
  emerald: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  rose: 'border-rose-100 bg-rose-50 text-rose-700',
}

interface StatCardProps {
  label: string
  value: number
  icon: LucideIcon
  hint?: string
  tone?: StatTone
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = 'brand',
}: StatCardProps) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-body">{label}</p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums tracking-tight text-ink">
            {value}
          </p>
          {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border ${toneStyles[tone]}`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      </div>
    </div>
  )
}
