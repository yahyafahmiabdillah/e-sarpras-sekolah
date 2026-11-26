import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  Camera,
  ClipboardList,
  Eye,
  EyeOff,
  History,
  LoaderCircle,
  Lock,
  LogIn,
  Mail,
  Wrench,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../services/api'
import { fieldClass, labelClass, primaryButtonClass } from '../lib/styles'

const demoAccounts = [
  {
    role: 'Admin',
    email: 'admin@sekolah.sch.id',
  },
  {
    role: 'Teknisi',
    email: 'teknisi1@sekolah.sch.id',
  },
  {
    role: 'Pelapor',
    email: 'siswa1@sekolah.sch.id',
  },
]

const features = [
  {
    icon: ClipboardList,
    title: 'Pelaporan terpusat',
    description: 'Satu kanal resmi untuk seluruh laporan kerusakan.',
  },
  {
    icon: Wrench,
    title: 'Penugasan teknisi',
    description: 'Validasi admin dan penugasan teknisi tercatat rapi.',
  },
  {
    icon: History,
    title: 'Riwayat transparan',
    description: 'Setiap perubahan status memiliki jejak waktu.',
  },
  {
    icon: Camera,
    title: 'Dokumentasi visual',
    description: 'Foto sebelum dan sesudah perbaikan tersimpan.',
  },
]

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [selectedDemo, setSelectedDemo] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await login(email.trim(), password)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const fillDemoAccount = (role: string, demoEmail: string) => {
    setEmail(demoEmail)
    setPassword('password')
    setSelectedDemo(role)
    setError('')
  }

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.08fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-navy px-10 py-10 text-cream lg:flex lg:flex-col xl:px-14">
        <Building2
          className="pointer-events-none absolute -bottom-16 -right-16 h-80 w-80 text-white/[0.035]"
          strokeWidth={1}
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-brand text-white">
            <Building2 className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-cream">E-Sarpras</p>
            <p className="text-xs text-slate-400">Sarana &amp; Prasarana Sekolah</p>
          </div>
        </div>

        <div className="relative flex flex-1 flex-col justify-center py-12">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-seafoam/60" aria-hidden="true" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-seafoam">
              Sistem Pengaduan Sekolah
            </p>
          </div>

          <h1 className="mt-5 max-w-xl text-4xl font-bold leading-tight tracking-tight text-cream xl:text-[2.75rem]">
            Pengelolaan sarana prasarana yang tertata dan terukur.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
            Laporkan kerusakan barang dan fasilitas sekolah, pantau penugasan
            teknisi, dan dokumentasikan setiap perbaikan dalam satu alur kerja.
          </p>

          <div className="mt-10 grid max-w-xl grid-cols-2 gap-3">
            {features.map((feature) => {
              const Icon = feature.icon

              return (
                <div
                  key={feature.title}
                  className="rounded-md border border-white/10 bg-white/[0.035] p-4"
                >
                  <Icon className="h-4 w-4 text-seafoam" strokeWidth={1.75} />
                  <p className="mt-3 text-sm font-semibold text-cream">
                    {feature.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          E-Sarpras &middot; Lingkungan Sekolah
        </p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand text-white">
              <Building2 className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-ink">E-Sarpras</p>
              <p className="text-xs text-body">Sarana &amp; Prasarana Sekolah</p>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface p-6 sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
              Akses Pengguna
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink">
              Masuk ke akun
            </h2>
            <p className="mt-2 text-sm leading-6 text-body">
              Gunakan akun sekolah Anda untuk mengakses layanan pengaduan sarana
              prasarana.
            </p>

            {error ? (
              <div
                role="alert"
                className="mt-5 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm leading-5 text-rose-700"
              >
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className={labelClass}>
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    strokeWidth={1.75}
                  />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={`${fieldClass} pl-9`}
                    placeholder="nama@sekolah.sch.id"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    strokeWidth={1.75}
                  />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={`${fieldClass} pl-9 pr-10`}
                    placeholder="Masukkan password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-ink"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`${primaryButtonClass} w-full`}
              >
                {isSubmitting ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                ) : (
                  <LogIn className="h-4 w-4" strokeWidth={1.75} />
                )}
                {isSubmitting ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div className="mt-6 border-t border-line pt-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-body">
                  Isi Akun Demo
                </p>
                <p className="text-[11px] text-slate-500">Password: password</p>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {demoAccounts.map((account) => (
                  <button
                    key={account.role}
                    type="button"
                    onClick={() => fillDemoAccount(account.role, account.email)}
                    className={`rounded-md border px-2.5 py-2 text-left transition-colors ${
                      selectedDemo === account.role
                        ? 'border-brand bg-brand-soft'
                        : 'border-line bg-surface hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-xs font-semibold text-ink">
                      {account.role}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-body">
                      {account.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs leading-5 text-slate-500">
            Akses hanya untuk pengguna terdaftar di lingkungan sekolah.
          </p>
        </div>
      </main>
    </div>
  )
}
