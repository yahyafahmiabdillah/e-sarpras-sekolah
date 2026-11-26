import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleCheckBig,
  ClipboardList,
  MapPin,
  MessageSquare,
  Tag,
  UserRound,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'
import api, { getApiErrorMessage } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatDateTime } from '../lib/format'
import { primaryButtonClass, secondaryButtonClass } from '../lib/styles'
import type { ApiResponse, Complaint } from '../types'
import { StatusBadge } from '../components/ui/StatusBadge'
import { UrgencyBadge } from '../components/ui/UrgencyBadge'
import { LoadingState } from '../components/ui/LoadingState'
import { EmptyState } from '../components/ui/EmptyState'
import { PhotoComparison } from '../components/complaints/PhotoComparison'
import { Timeline } from '../components/complaints/Timeline'
import { ComplaintActions } from '../components/complaints/ComplaintActions'

interface DetailItemProps {
  icon: LucideIcon
  label: string
  value: string
  detail?: string | null
}

function DetailItem({ icon: Icon, label, value, detail }: DetailItemProps) {
  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-slate-50 text-slate-500">
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-medium text-ink">{value}</p>
        {detail ? <p className="mt-0.5 text-xs text-body">{detail}</p> : null}
      </div>
    </div>
  )
}

export function ComplaintDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const location = useLocation()
  const [complaint, setComplaint] = useState<Complaint | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState(() => {
    const state = location.state as { created?: boolean } | null
    return state?.created ? 'Laporan berhasil dibuat dan menunggu verifikasi admin.' : ''
  })

  useEffect(() => {
    let isActive = true
    setIsLoading(true)
    setError('')

    api
      .get<ApiResponse<Complaint>>(`/complaints/${id}`)
      .then((response) => {
        if (isActive) {
          setComplaint(response.data.data)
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

    return () => {
      isActive = false
    }
  }, [id, reloadKey])

  const handleUpdated = (updatedComplaint: Complaint) => {
    setComplaint(updatedComplaint)
    setNotice('Tindakan berhasil disimpan dan status tiket telah diperbarui.')
  }

  const backTo =
    user?.role === 'admin'
      ? '/admin/complaints'
      : user?.role === 'teknisi'
        ? '/teknisi/tasks'
        : '/complaints'

  if (isLoading) {
    return <LoadingState label="Memuat detail tiket" />
  }

  if (error || !complaint) {
    return (
      <div className="space-y-4">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Kembali ke daftar tiket
        </Link>
        <div className="rounded-lg border border-line bg-surface p-6">
          <h2 className="text-sm font-semibold text-ink">Detail tiket tidak dapat ditampilkan</h2>
          <p className="mt-2 text-sm leading-6 text-body">
            {error || 'Tiket tidak ditemukan atau bukan bagian dari hak akses Anda.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setReloadKey((current) => current + 1)}
              className={secondaryButtonClass}
            >
              Coba lagi
            </button>
            <Link to={backTo} className={primaryButtonClass}>
              Lihat Daftar Tiket
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const adminNoteStyle =
    complaint.status === 'rejected'
      ? 'border-rose-200 bg-rose-50 text-rose-900'
      : 'border-amber-200 bg-amber-50 text-amber-900'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Kembali ke daftar tiket
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-body">
              {complaint.ticket_code}
            </span>
            <StatusBadge status={complaint.status} label={complaint.status_label} />
            <UrgencyBadge
              urgency={complaint.urgency}
              label={complaint.urgency_label}
            />
          </div>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {complaint.item_name}
          </h2>
          <p className="mt-1 text-sm text-body">
            {complaint.room?.name ?? 'Ruangan tidak tersedia'}
            {complaint.room?.location_detail
              ? ` - ${complaint.room.location_detail}`
              : ''}
          </p>
        </div>

        <div className="flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-xs text-body">
          <CalendarDays className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.75} />
          Dilaporkan {formatDate(complaint.created_at)}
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

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded-lg border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-brand" strokeWidth={1.75} />
              <h3 className="text-sm font-semibold text-ink">Informasi Tiket</h3>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <DetailItem
                icon={UserRound}
                label="Pelapor"
                value={complaint.user?.name ?? '-'}
                detail={complaint.user?.identity_info ?? complaint.user?.email}
              />
              <DetailItem
                icon={Wrench}
                label="Teknisi"
                value={complaint.technician?.name ?? 'Belum ditugaskan'}
                detail={complaint.technician?.identity_info}
              />
              <DetailItem
                icon={MapPin}
                label="Ruangan"
                value={complaint.room?.name ?? '-'}
                detail={complaint.room?.location_detail}
              />
              <DetailItem
                icon={Tag}
                label="Kategori"
                value={complaint.category?.name ?? '-'}
              />
              <DetailItem
                icon={CalendarDays}
                label="Tanggal Lapor"
                value={formatDateTime(complaint.created_at)}
              />
              <DetailItem
                icon={CircleCheckBig}
                label="Diselesaikan"
                value={
                  complaint.resolved_at
                    ? formatDateTime(complaint.resolved_at)
                    : 'Belum diselesaikan'
                }
              />
            </div>

            <div className="mt-6 border-t border-line pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Deskripsi Kerusakan
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink">
                {complaint.description}
              </p>
            </div>
          </section>

          {complaint.admin_note ? (
            <section className={`rounded-lg border p-5 ${adminNoteStyle}`}>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" strokeWidth={1.75} />
                <h3 className="text-sm font-semibold">
                  {complaint.status === 'rejected' ? 'Alasan Penolakan' : 'Catatan Admin'}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-6">{complaint.admin_note}</p>
            </section>
          ) : null}

          <section className="rounded-lg border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">Dokumentasi Foto</h3>
                <p className="mt-1 text-xs text-body">
                  Perbandingan kondisi sebelum dan sesudah perbaikan.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <PhotoComparison
                beforeUrl={complaint.photo_before_url}
                afterUrl={complaint.photo_after_url}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <ComplaintActions complaint={complaint} onUpdated={handleUpdated} />

          <section className="rounded-lg border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">Riwayat Status</h3>
                <p className="mt-1 text-xs text-body">
                  {complaint.logs?.length ?? 0} perubahan tercatat
                </p>
              </div>
            </div>

            <div className="mt-5">
              {complaint.logs && complaint.logs.length > 0 ? (
                <Timeline logs={complaint.logs} />
              ) : (
                <EmptyState
                  title="Belum ada riwayat"
                  description="Riwayat perubahan status akan tampil setelah tiket diproses."
                />
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
