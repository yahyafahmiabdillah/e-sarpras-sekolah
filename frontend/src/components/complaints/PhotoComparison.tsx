import { useState } from 'react'
import { Camera, ImageOff, Maximize2 } from 'lucide-react'
import { Modal } from '../ui/Modal'

interface PhotoPanelProps {
  label: string
  url: string | null
  accent: 'before' | 'after'
  emptyMessage: string
}

function PhotoPanel({ label, url, accent, emptyMessage }: PhotoPanelProps) {
  const [failed, setFailed] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  const hasImage = Boolean(url) && !failed
  const accentClass =
    accent === 'before'
      ? 'bg-slate-400'
      : 'bg-emerald-500'

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className={`h-1.5 w-1.5 rounded-full ${accentClass}`} aria-hidden="true" />
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-body">
          {label}
        </p>
      </div>

      {hasImage && url ? (
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="group relative block w-full overflow-hidden rounded-md border border-line bg-slate-100"
          aria-label={`Perbesar foto ${label.toLowerCase()}`}
        >
          <img
            src={url}
            alt={label}
            className="aspect-[4/3] w-full object-cover transition-opacity group-hover:opacity-95"
            onError={() => setFailed(true)}
            loading="lazy"
          />
          <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md border border-white/40 bg-slate-950/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          </span>
        </button>
      ) : (
        <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-line bg-slate-50 px-4 text-center">
          {failed ? (
            <ImageOff className="h-6 w-6 text-slate-400" strokeWidth={1.5} />
          ) : (
            <Camera className="h-6 w-6 text-slate-400" strokeWidth={1.5} />
          )}
          <p className="text-xs text-body">{emptyMessage}</p>
        </div>
      )}

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={label}
        size="lg"
      >
        {url ? (
          <img
            src={url}
            alt={label}
            className="max-h-[65vh] w-full rounded-md border border-line object-contain"
          />
        ) : null}
      </Modal>
    </div>
  )
}

interface PhotoComparisonProps {
  beforeUrl: string | null
  afterUrl: string | null
}

export function PhotoComparison({ beforeUrl, afterUrl }: PhotoComparisonProps) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <PhotoPanel
        key={beforeUrl ?? 'before-empty'}
        label="Sebelum Perbaikan"
        url={beforeUrl}
        accent="before"
        emptyMessage="Foto kerusakan belum tersedia."
      />
      <PhotoPanel
        key={afterUrl ?? 'after-empty'}
        label="Sesudah Perbaikan"
        url={afterUrl}
        accent="after"
        emptyMessage="Belum ada dokumentasi hasil perbaikan."
      />
    </div>
  )
}
