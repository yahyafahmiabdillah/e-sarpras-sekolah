import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import api, { getApiErrorMessage } from '../../services/api'
import {
  formatNumber,
  statusLabels,
  statusOrder,
} from '../../lib/format'
import { secondaryButtonClass } from '../../lib/styles'
import type {
  ApiResponse,
  Complaint,
  ComplaintStatus,
  PaginatedResponse,
  PaginationMeta,
  ReferenceData,
  UrgencyLevel,
} from '../../types'
import { ComplaintTable } from '../../components/complaints/ComplaintTable'
import { AdminComplaintQuickActions } from '../../components/admin/AdminComplaintQuickActions'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingState } from '../../components/ui/LoadingState'
import { Pagination } from '../../components/ui/Pagination'

const urgencyOptions: Array<{ value: UrgencyLevel; label: string }> = [
  { value: 'low', label: 'Rendah' },
  { value: 'medium', label: 'Sedang' },
  { value: 'high', label: 'Tinggi' },
]

export function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [references, setReferences] = useState<ReferenceData | null>(null)
  const [referencesError, setReferencesError] = useState('')
  const [referencesReloadKey, setReferencesReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ComplaintStatus | ''>('')
  const [urgency, setUrgency] = useState<UrgencyLevel | ''>('')
  const [roomId, setRoomId] = useState('')
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true
    setReferencesError('')

    api
      .get<ApiResponse<ReferenceData>>('/references')
      .then((response) => {
        if (isActive) {
          setReferences(response.data.data)
        }
      })
      .catch((requestError) => {
        if (isActive) {
          setReferencesError(getApiErrorMessage(requestError))
        }
      })

    return () => {
      isActive = false
    }
  }, [referencesReloadKey])

  useEffect(() => {
    let isActive = true

    const timer = window.setTimeout(() => {
      setIsLoading(true)
      setError('')

      api
        .get<PaginatedResponse<Complaint>>('/complaints', {
          params: {
            status: status || undefined,
            urgency: urgency || undefined,
            room_id: roomId || undefined,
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
  }, [search, status, urgency, roomId, page, reloadKey])

  const hasActiveFilters =
    search.trim() !== '' || status !== '' || urgency !== '' || roomId !== ''

  const resetFilters = () => {
    setSearch('')
    setStatus('')
    setUrgency('')
    setRoomId('')
    setPage(1)
  }

  const handleActionCompleted = (message: string) => {
    setNotice(message)
    setReloadKey((current) => current + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Administrasi Tiket
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Manajemen Tiket Masuk
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-body">
            {meta
              ? `${formatNumber(meta.total)} tiket ditemukan. Validasi laporan dan tugaskan teknisi dari tabel ini.`
              : 'Validasi laporan dan tugaskan teknisi dari daftar tiket masuk.'}
          </p>
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              strokeWidth={1.75}
            />
            <p className="text-sm leading-6 text-emerald-800">{notice}</p>
          </div>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-emerald-700 hover:bg-emerald-100"
            aria-label="Tutup pemberitahuan"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      ) : null}

      {referencesError ? (
        <div className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-amber-800">
            Data ruangan dan teknisi gagal dimuat. {referencesError}
          </p>
          <button
            type="button"
            onClick={() => setReferencesReloadKey((current) => current + 1)}
            className="text-xs font-semibold text-amber-900 underline"
          >
            Muat ulang referensi
          </button>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="border-b border-line p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-sm">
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

              <select
                value={urgency}
                onChange={(event) => {
                  setUrgency(event.target.value as UrgencyLevel | '')
                  setPage(1)
                }}
                className="h-10 rounded-md border border-line bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                aria-label="Filter urgensi"
              >
                <option value="">Semua urgensi</option>
                {urgencyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={roomId}
                onChange={(event) => {
                  setRoomId(event.target.value)
                  setPage(1)
                }}
                className="h-10 max-w-52 rounded-md border border-line bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                aria-label="Filter ruangan"
              >
                <option value="">Semua ruangan</option>
                {references?.rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className={secondaryButtonClass}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Reset
                </button>
              ) : null}
            </div>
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
            <LoadingState label="Memuat seluruh tiket" />
          </div>
        ) : complaints.length > 0 ? (
          <>
            <ComplaintTable
              complaints={complaints}
              renderActions={(complaint) => (
                <AdminComplaintQuickActions
                  complaint={complaint}
                  technicians={references?.technicians ?? []}
                  onCompleted={handleActionCompleted}
                />
              )}
            />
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
                  : 'Belum ada tiket masuk'
              }
              description={
                hasActiveFilters
                  ? 'Ubah kombinasi filter atau kata kunci pencarian.'
                  : 'Laporan baru dari pelapor akan muncul di halaman ini.'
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
                ) : undefined
              }
            />
          </div>
        )}
      </section>
    </div>
  )
}
