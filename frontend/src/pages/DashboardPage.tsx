import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CircleCheckBig,
  ClipboardList,
  Clock3,
  LoaderCircle,
  Plus,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api, { getApiErrorMessage } from '../services/api'
import { primaryButtonClass } from '../lib/styles'
import type { ApiResponse, DashboardData } from '../types'
import { StatCard } from '../components/ui/StatCard'
import { StatusDistribution } from '../components/complaints/StatusDistribution'
import { ComplaintTable } from '../components/complaints/ComplaintTable'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingState } from '../components/ui/LoadingState'

interface StatDefinition {
  key: 'total' | 'pending' | 'in_progress' | 'resolved'
  label: string
  icon: LucideIcon
  tone: 'brand' | 'amber' | 'sky' | 'emerald'
}

const statDefinitions: StatDefinition[] = [
  {
    key: 'total',
    label: 'Total Tiket',
    icon: ClipboardList,
    tone: 'brand',
  },
  {
    key: 'pending',
    label: 'Menunggu',
    icon: Clock3,
    tone: 'amber',
  },
  {
    key: 'in_progress',
    label: 'Diproses',
    icon: Wrench,
    tone: 'sky',
  },
  {
    key: 'resolved',
    label: 'Selesai',
    icon: CircleCheckBig,
    tone: 'emerald',
  },
]

const roleDescriptions = {
  admin: 'Pantau seluruh laporan, validasi tiket, dan distribusi pekerjaan teknisi.',
  teknisi: 'Fokus pada tiket yang ditugaskan dan selesaikan perbaikan tepat waktu.',
  pelapor: 'Pantau perkembangan laporan kerusakan yang Anda kirimkan.',
}

export function DashboardPage() {
  const { user } = useAuth()
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true
    setIsLoading(true)
    setError('')

    api
      .get<ApiResponse<DashboardData>>('/dashboard/stats')
      .then((response) => {
        if (isActive) {
          setDashboard(response.data.data)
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
  }, [reloadKey])

  const firstName = user?.name.split(' ')[0] ?? 'Pengguna'
  const roleDescription = user ? roleDescriptions[user.role] : ''
  const canCreate = user?.role === 'pelapor'
  const ticketsLink =
    user?.role === 'admin'
      ? '/admin/complaints'
      : user?.role === 'teknisi'
        ? '/teknisi/tasks'
        : '/complaints'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Ringkasan Operasional
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Selamat datang, {firstName}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-body">
            {roleDescription}
          </p>
        </div>

        {canCreate ? (
          <Link to="/complaints/create" className={primaryButtonClass}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Buat Laporan
          </Link>
        ) : null}
      </div>

      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((current) => current + 1)}
            className="inline-flex h-9 items-center justify-center rounded-md border border-rose-200 bg-white px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50"
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <LoadingState label="Memuat ringkasan dashboard" />
      ) : dashboard ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statDefinitions.map((definition) => (
              <StatCard
                key={definition.key}
                label={definition.label}
                value={dashboard.stats[definition.key]}
                icon={definition.icon}
                tone={definition.tone}
              />
            ))}
          </div>

          <StatusDistribution stats={dashboard.stats} />

          <section className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3.5">
              <div>
                <h2 className="text-sm font-semibold text-ink">Tiket Terbaru</h2>
                <p className="mt-0.5 text-xs text-body">
                  Lima tiket terakhir sesuai hak akses Anda.
                </p>
              </div>
              <Link
                to={ticketsLink}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
              >
                Lihat semua
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>

            {dashboard.latest_complaints.length > 0 ? (
              <ComplaintTable complaints={dashboard.latest_complaints} />
            ) : (
              <div className="p-4">
                <EmptyState
                  title="Belum ada tiket"
                  description="Tiket pengaduan yang masuk akan tampil di bagian ini."
                  action={
                    canCreate ? (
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
        </>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-surface px-6 py-12 text-center">
          <LoaderCircle className="h-5 w-5 text-slate-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-medium text-ink">Data belum tersedia</p>
          <p className="mt-1 text-sm text-body">
            Muat ulang halaman untuk mengambil ringkasan terbaru.
          </p>
        </div>
      )}
    </div>
  )
}
