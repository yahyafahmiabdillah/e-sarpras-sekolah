import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Building2,
  ClipboardCheck,
  ClipboardList,
  DoorOpen,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Tags,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { formatToday, getInitials, roleLabels } from '../../lib/format'
import type { UserRole } from '../../types'

interface NavigationItem {
  to: string
  label: string
  icon: LucideIcon
  roles: UserRole[]
}

interface NavigationSection {
  label: string
  items: NavigationItem[]
}

const navigationSections: NavigationSection[] = [
  {
    label: 'Operasional',
    items: [
      {
        to: '/dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        roles: ['admin', 'teknisi', 'pelapor'],
      },
      {
        to: '/complaints',
        label: 'Tiket Pengaduan',
        icon: ClipboardList,
        roles: ['teknisi', 'pelapor'],
      },
      {
        to: '/complaints/create',
        label: 'Buat Laporan',
        icon: PlusCircle,
        roles: ['pelapor'],
      },
      {
        to: '/teknisi/tasks',
        label: 'Tugas Perbaikan',
        icon: ClipboardCheck,
        roles: ['teknisi'],
      },
    ],
  },
  {
    label: 'Administrasi',
    items: [
      {
        to: '/admin/complaints',
        label: 'Tiket Masuk',
        icon: Inbox,
        roles: ['admin'],
      },
      {
        to: '/admin/rooms',
        label: 'Data Ruangan',
        icon: DoorOpen,
        roles: ['admin'],
      },
      {
        to: '/admin/categories',
        label: 'Kategori Barang',
        icon: Tags,
        roles: ['admin'],
      },
      {
        to: '/admin/users',
        label: 'Kelola Pengguna',
        icon: Users,
        roles: ['admin'],
      },
    ],
  },
]

function isNavigationActive(pathname: string, target: string): boolean {
  if (target === '/complaints') {
    return (
      pathname === '/complaints' ||
      (pathname.startsWith('/complaints/') && pathname !== '/complaints/create')
    )
  }

  return pathname === target || pathname.startsWith(`${target}/`)
}

function getPageMeta(pathname: string): { title: string; subtitle: string } {
  if (pathname === '/dashboard') {
    return {
      title: 'Dashboard',
      subtitle: 'Ringkasan operasional sarana dan prasarana',
    }
  }

  if (pathname === '/complaints/create') {
    return {
      title: 'Buat Laporan',
      subtitle: 'Laporkan kerusakan barang atau fasilitas sekolah',
    }
  }

  if (pathname.startsWith('/complaints/')) {
    return {
      title: 'Detail Tiket',
      subtitle: 'Riwayat penanganan dan dokumentasi perbaikan',
    }
  }

  if (pathname === '/complaints') {
    return {
      title: 'Tiket Pengaduan',
      subtitle: 'Pantau dan kelola laporan kerusakan',
    }
  }

  if (pathname === '/admin/complaints') {
    return {
      title: 'Manajemen Tiket Masuk',
      subtitle: 'Validasi laporan dan atur penugasan teknisi',
    }
  }

  if (pathname === '/admin/rooms') {
    return {
      title: 'Data Ruangan',
      subtitle: 'Kelola ruangan sekolah untuk form laporan',
    }
  }

  if (pathname === '/admin/categories') {
    return {
      title: 'Kategori Barang',
      subtitle: 'Kelola pengelompokan barang dan fasilitas',
    }
  }

  if (pathname === '/admin/users') {
    return {
      title: 'Kelola Pengguna',
      subtitle: 'Atur akun dan hak akses pengguna',
    }
  }

  if (pathname === '/teknisi/tasks') {
    return {
      title: 'Tugas Perbaikan',
      subtitle: 'Daftar tugas yang ditugaskan kepada Anda',
    }
  }

  return {
    title: 'E-Sarpras',
    subtitle: 'Sistem pengaduan sarana prasarana',
  }
}

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  if (!user) {
    return null
  }

  const visibleSections = navigationSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.roles.includes(user.role)),
    }))
    .filter((section) => section.items.length > 0)
  const pageMeta = getPageMeta(location.pathname)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-canvas">
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-30 bg-slate-950/45 lg:hidden"
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-slate-800 bg-navy transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Link
            to="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand text-white">
              <Building2 className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-cream">
                E-Sarpras
              </p>
              <p className="truncate text-[11px] text-slate-400">
                Sarana &amp; Prasarana
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Navigasi utama">
          {visibleSections.map((section, sectionIndex) => (
            <div key={section.label} className={sectionIndex === 0 ? '' : 'mt-6'}>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                {section.label}
              </p>

              <div className="mt-2 space-y-1">
                {section.items.map((item) => {
                  const active = isNavigationActive(location.pathname, item.to)
                  const Icon = item.icon

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-brand text-white'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-white' : 'text-slate-400'
                        }`}
                        strokeWidth={1.75}
                      />
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-brand/20 text-xs font-bold text-seafoam">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-cream">
                {user.name}
              </p>
              <p className="truncate text-xs text-slate-400">
                {user.identity_info ?? user.email}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="inline-flex rounded-md border border-seafoam/20 bg-seafoam/10 px-2 py-1 text-[11px] font-semibold text-seafoam">
              {roleLabels[user.role]}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              {isLoggingOut ? 'Keluar...' : 'Keluar'}
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 border-b border-line bg-surface">
          <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line text-body hover:bg-slate-50 lg:hidden"
                aria-label="Buka menu"
              >
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold tracking-tight text-ink">
                  {pageMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-body sm:block">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden text-xs text-body md:block">
                {formatToday()}
              </span>
              <span className="inline-flex rounded-md border border-line bg-slate-50 px-2 py-1 text-[11px] font-semibold text-body">
                {roleLabels[user.role]}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
