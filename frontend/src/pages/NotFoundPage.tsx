import { Link } from 'react-router-dom'
import { ArrowLeft, FileQuestion } from 'lucide-react'
import { primaryButtonClass } from '../lib/styles'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-line bg-slate-50 text-slate-500">
          <FileQuestion className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <p className="mt-5 font-mono text-xs font-semibold text-brand">404</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-ink">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm leading-6 text-body">
          Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <Link to="/dashboard" className={`${primaryButtonClass} mt-6`}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  )
}
