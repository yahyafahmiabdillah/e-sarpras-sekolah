import { useEffect, useState } from 'react'
import {
  CircleCheckBig,
  Clock3,
  RotateCcw,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import api, { getApiErrorMessage } from '../../services/api'
import { formatNumber, statusLabels } from '../../lib/format'
import { secondaryButtonClass } from '../../lib/styles'
import type {
  ApiResponse,
  Complaint,
  ComplaintStatus,
  DashboardData,
  PaginatedResponse,
  PaginationMeta,
} from '../../types'
import { ComplaintTable } from '../../components/complaints/ComplaintTable'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingState } from '../../components/ui/LoadingState'
import { Pagination } from '../../components/ui/Pagination'

interface TaskTab {
  status: Extract<ComplaintStatus, 'pending' | 'in_progress' | 'resolved'>
  label: string
  description: string
  icon: LucideIcon
}

const taskTabs: TaskTab[] = [
  {
    status: 'pending',
    label: 'Menunggu Dikerjakan',
    description: 'Tugas yang sudah ditugaskan dan siap dimulai.',
    icon: Clock3,
  },
  {
    status: 'in_progress',
    label: 'Sedang Diperbaiki',
    description: 'Tugas yang sedang Anda tangani saat ini.',
    icon: Wrench,
  },
  {
    status: 'resolved',
    label: 'Selesai',
    description: 'Riwayat perbaikan yang telah diselesaikan.',
    icon: CircleCheckBig,
  },
]

const emptyDescriptions: Record<TaskTab['status'], string> = {
  pending:
    'Belum ada tugas yang menunggu. Tugas baru akan muncul setelah admin menugaskannya kepada Anda.',
  in_progress:
    'Tidak ada perbaikan yang sedang berjalan. Mulai tugas dari tab Menunggu Dikerjakan.',
  resolved:
    'Belum ada tugas yang diselesaikan. Riwayat perbaikan akan tampil di sini.',
}

export function TechnicianTasksPage() {
  const [activeStatus, setActiveStatus] =
    useState<TaskTab['status']>('pending')
  const [tasks, setTasks] = useState<Complaint[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [stats, setStats] = useState<DashboardData['stats'] | null>(null)
  const [statsError, setStatsError] = useState('')
  const [statsReloadKey, setStatsReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true
    setStatsError('')

    api
      .get<ApiResponse<DashboardData>>('/dashboard/stats')
      .then((response) => {
        if (isActive) {
          setStats(response.data.data.stats)
        }
      })
      .catch((requestError) => {
        if (isActive) {
          setStatsError(getApiErrorMessage(requestError))
        }
      })

    return () => {
      isActive = false
    }
  }, [statsReloadKey])

  useEffect(() => {
    let isActive = true
    setIsLoading(true)
    setError('')

    api
      .get<PaginatedResponse<Complaint>>('/complaints', {
        params: {
          status: activeStatus,
          page,
        },
      })
      .then((response) => {
        if (isActive) {
          setTasks(response.data.data)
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

    return () => {
      isActive = false
    }
  }, [activeStatus, page, reloadKey])

  const activeTab = taskTabs.find((tab) => tab.status === activeStatus) ?? taskTabs[0]

  const changeTab = (status: TaskTab['status']) => {
    setActiveStatus(status)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Ruang Kerja Teknisi
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Tugas Perbaikan
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-body">
          Daftar tiket yang ditugaskan kepada Anda, dikelompokkan berdasarkan
          tahap penanganan.
        </p>
      </div>

      {statsError ? (
        <div className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-amber-800">
            Ringkasan jumlah tugas gagal dimuat. {statsError}
          </p>
          <button
            type="button"
            onClick={() => setStatsReloadKey((current) => current + 1)}
            className="text-xs font-semibold text-amber-900 underline"
          >
            Muat ulang
          </button>
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-3" role="tablist" aria-label="Status tugas">
        {taskTabs.map((tab) => {
          const active = tab.status === activeStatus
          const Icon = tab.icon
          const count = stats ? stats[tab.status] : null

          return (
            <button
              key={tab.status}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => changeTab(tab.status)}
              className={`flex items-start justify-between gap-3 rounded-lg border p-4 text-left transition-colors ${
                active
                  ? 'border-brand bg-brand-soft'
                  : 'border-line bg-surface hover:bg-slate-50'
              }`}
            >
              <div className="flex gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
                    active
                      ? 'border-teal-200 bg-white text-brand'
                      : 'border-line bg-slate-50 text-slate-500'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      active ? 'text-brand' : 'text-ink'
                    }`}
                  >
                    {tab.label}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-body">
                    {tab.description}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-md px-2 py-1 font-mono text-sm font-semibold tabular-nums ${
                  active ? 'bg-brand text-white' : 'bg-slate-100 text-ink'
                }`}
              >
                {count === null ? '-' : formatNumber(count)}
              </span>
            </button>
          )
        })}
      </div>

      <section className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-ink">{activeTab.label}</h3>
            <p className="mt-0.5 text-xs text-body">
              {meta
                ? `${formatNumber(meta.total)} tugas pada status ${statusLabels[activeStatus].toLowerCase()}.`
                : activeTab.description}
            </p>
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
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              Coba lagi
            </button>
          </div>
        ) : isLoading ? (
          <div className="p-4">
            <LoadingState label="Memuat daftar tugas" />
          </div>
        ) : tasks.length > 0 ? (
          <>
            <ComplaintTable complaints={tasks} />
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
              icon={activeTab.icon}
              title={`Tidak ada tugas ${activeTab.label.toLowerCase()}`}
              description={emptyDescriptions[activeStatus]}
            />
          </div>
        )}
      </section>
    </div>
  )
}
