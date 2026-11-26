import { LoaderCircle } from 'lucide-react'

export function LoadingState({ label = 'Memuat data' }: { label?: string }) {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-lg border border-line bg-surface">
      <div className="flex items-center gap-3 text-sm font-medium text-body">
        <LoaderCircle className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} />
        {label}
      </div>
    </div>
  )
}
