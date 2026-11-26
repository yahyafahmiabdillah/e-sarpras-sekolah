import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LoaderCircle,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api, { getApiErrorMessage } from '../services/api'
import { formatNumber, statusLabels, statusOrder } from '../lib/format'
import { primaryButtonClass, secondaryButtonClass } from '../lib/styles'
import type {
  Complaint,
  ComplaintStatus,
  PaginatedResponse,
  PaginationMeta,
} from '../types'
import { ComplaintTable } from '../components/complaints/ComplaintTable'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingState } from '../components/ui/LoadingState'
import { Pagination } from '../components/ui/Pagination'

export function ComplaintsPage() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ComplaintStatus | ''>('')
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true

    const timer = window.setTimeout(() => {
      setIsLoading(true)
      setError('')

      api
        .get<PaginatedResponse<Complaint>>('/complaints', {
          params: {
            status: status || undefined,
            search: search.trim() || undefined,
            page,
          },
        })
        .then((response) => {
          if (isActive) {
            setComplaints(response.data.data)
            setMeta(response.data.meta)
          }
        })
        .catch((requestError) => {
          if (isActive) {
            setError(getApiErrorMessage(requestError))
          }
        })
        .finally(() => {
          if (isActive) {
            setIsLoading(false)
          }
        })
    }, 250)

    return () => {
      isActive = false
      window.clearTimeout(timer)
    }
  }, [search, status, page, reloadKey])

  const hasActiveFilters = search.trim() !== '' || status !== ''
  const canCreate = user?.role === 'pelapor'

  const resetFilters = () => {
    setSearch('')
    setStatus('')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Daftar Laporan
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Tiket Pengaduan
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-body">
            {meta
              ? `${formatNumber(meta.total)} tiket ditemukan sesuai hak akses dan filter Anda.`
              : 'Pantau laporan kerusakan dan status penanganannya.'}
          </p>
        </div>

        {canCreate ? (
          <Link to="/complaints/create" className={primaryButtonClass}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Buat Laporan
          </Link>
        ) : null}
      </div>

      <section className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Cari kode tiket atau nama barang"
              className="h-10 w-full rounded-md border border-line bg-surface pl-9 pr-9 text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              aria-label="Cari tiket"
            />
            {search ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setPage(1)
                }}
                className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-ink"
                aria-label="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as ComplaintStatus | '')
                setPage(1)
              }}
              className="h-10 rounded-md border border-line bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              aria-label="Filter status"
            >
              <option value="">Semua status</option>
              {statusOrder.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusLabels[statusOption]}
                </option>
              ))}
            </select>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className={`${secondaryButtonClass} h-10`}
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                Reset
              </button>
            ) : null}
          </div>
        </div>

        {error ? (
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-rose-700">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((current) => current + 1)}
              className={`${secondaryButtonClass} shrink-0`}
            >
              Coba lagi
            </button>
          </div>
        ) : isLoading ? (
          <div className="p-4">
            <LoadingState label="Memuat daftar tiket" />
          </div>
        ) : complaints.length > 0 ? (
          <>
            <ComplaintTable complaints={complaints} />
            {meta ? (
              <Pagination
                currentPage={meta.current_page}
                lastPage={meta.last_page}
                total={meta.total}
                onPageChange={setPage}
              />
            ) : null}
          </>
        ) : (
          <div className="p-4">
            <EmptyState
              title={
                hasActiveFilters
                  ? 'Tidak ada tiket yang sesuai'
                  : 'Belum ada tiket pengaduan'
              }
              description={
                hasActiveFilters
                  ? 'Ubah kata kunci atau filter status untuk menemukan tiket lain.'
                  : canCreate
                    ? 'Laporkan kerusakan barang atau fasilitas sekolah melalui tombol di bawah.'
                    : 'Tiket akan tampil di sini setelah laporan masuk atau ditugaskan kepada Anda.'
              }
              action={
                hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className={secondaryButtonClass}
                  >
                    <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
                    Reset Filter
                  </button>
                ) : canCreate ? (
                  <Link to="/complaints/create" className={primaryButtonClass}>
                    <Plus className="h-4 w-4" strokeWidth={1.75} />
                    Buat Laporan
                  </Link>
                ) : undefined
              }
            />
          </div>
        )}
      </section>

      {isLoading && !error ? (
        <p className="flex items-center gap-2 text-xs text-body">
          <LoaderCircle className="h-3.5 w-3.5 animate-spin text-brand" strokeWidth={1.75} />
          Memperbarui daftar tiket
        </p>
      ) : null}
    </div>
  )
}
