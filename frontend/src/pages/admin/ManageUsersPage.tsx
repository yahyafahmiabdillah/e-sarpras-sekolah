import { useEffect, useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import api, { getApiErrorMessage, getApiFieldErrors } from '../../services/api'
import { formatDate, roleLabels } from '../../lib/format'
import {
  fieldClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../lib/styles'
import type { ApiResponse, User, UserRole } from '../../types'
import { Modal } from '../../components/ui/Modal'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingState } from '../../components/ui/LoadingState'

const roleOptions: UserRole[] = ['admin', 'teknisi', 'pelapor']

const roleStyles: Record<UserRole, string> = {
  admin: 'border-teal-200 bg-teal-50 text-teal-800',
  teknisi: 'border-sky-200 bg-sky-50 text-sky-800',
  pelapor: 'border-slate-200 bg-slate-50 text-slate-700',
}

interface UserFormValues {
  name: string
  email: string
  password: string
  role: UserRole
  identity_info: string
}

const emptyForm: UserFormValues = {
  name: '',
  email: '',
  password: '',
  role: 'pelapor',
  identity_info: '',
}

export function ManageUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formValues, setFormValues] = useState<UserFormValues>(emptyForm)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let isActive = true
    setIsLoading(true)
    setError('')

    api
      .get<ApiResponse<User[]>>('/admin/users')
      .then((response) => {
        if (isActive) {
          setUsers(response.data.data)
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

  const openCreate = () => {
    setEditingUser(null)
    setFormValues(emptyForm)
    setFormError('')
    setFieldErrors({})
    setFormOpen(true)
  }

  const openEdit = (user: User) => {
    setEditingUser(user)
    setFormValues({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      identity_info: user.identity_info ?? '',
    })
    setFormError('')
    setFieldErrors({})
    setFormOpen(true)
  }

  const closeForm = () => {
    if (isSaving) {
      return
    }

    setFormOpen(false)
    setFormError('')
    setFieldErrors({})
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)
    setFormError('')
    setFieldErrors({})

    const payload: Record<string, string> = {
      name: formValues.name.trim(),
      email: formValues.email.trim(),
      role: formValues.role,
      identity_info: formValues.identity_info.trim(),
    }

    if (formValues.password.trim()) {
      payload.password = formValues.password
    }

    try {
      if (editingUser) {
        await api.put<ApiResponse<User>>(`/admin/users/${editingUser.id}`, payload)
        setNotice(`Akun ${formValues.name} berhasil diperbarui.`)
      } else {
        await api.post<ApiResponse<User>>('/admin/users', payload)
        setNotice(`Akun ${formValues.name} berhasil ditambahkan.`)
      }

      setFormOpen(false)
      setReloadKey((current) => current + 1)
    } catch (requestError) {
      setFieldErrors(getApiFieldErrors(requestError))
      setFormError(getApiErrorMessage(requestError))
    } finally {
      setIsSaving(false)
    }
  }

  const openDelete = (user: User) => {
    setDeleteTarget(user)
    setDeleteError('')
  }

  const closeDelete = () => {
    if (isDeleting) {
      return
    }

    setDeleteTarget(null)
    setDeleteError('')
  }

  const handleDelete = async () => {
    if (!deleteTarget) {
      return
    }

    setIsDeleting(true)
    setDeleteError('')

    try {
      await api.delete(`/admin/users/${deleteTarget.id}`)
      setNotice(`Akun ${deleteTarget.name} berhasil dihapus.`)
      setDeleteTarget(null)
      setReloadKey((current) => current + 1)
    } catch (requestError) {
      setDeleteError(getApiErrorMessage(requestError))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Administrasi Akun
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Kelola Pengguna
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-body">
            Kelola akun admin, teknisi, dan pelapor yang dapat mengakses E-Sarpras.
          </p>
        </div>

        <button type="button" onClick={openCreate} className={primaryButtonClass}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Tambah Pengguna
        </button>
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

      <section className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-ink">Daftar Pengguna</h3>
            <p className="mt-0.5 text-xs text-body">
              {users.length} akun terdaftar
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
              Coba lagi
            </button>
          </div>
        ) : isLoading ? (
          <div className="p-4">
            <LoadingState label="Memuat data pengguna" />
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-slate-50/80">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                    Pengguna
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                    Role
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                    Identitas
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                    Dibuat
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-ink">{user.name}</p>
                      <p className="mt-0.5 text-xs text-body">{user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md border px-2 py-1 text-xs font-semibold ${roleStyles[user.role]}`}
                      >
                        {roleLabels[user.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-body">
                      {user.identity_info ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-xs text-body">
                      {formatDate(user.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-surface px-2 text-xs font-semibold text-ink hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(user)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4">
            <EmptyState
              icon={Users}
              title="Belum ada pengguna"
              description="Tambahkan akun pengguna untuk mulai menggunakan E-Sarpras."
              action={
                <button type="button" onClick={openCreate} className={primaryButtonClass}>
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  Tambah Pengguna
                </button>
              }
            />
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingUser ? 'Edit Pengguna' : 'Tambah Pengguna'}
        description={
          editingUser
            ? 'Perbarui data akun. Kosongkan password jika tidak ingin mengubahnya.'
            : 'Buat akun baru dan tentukan hak aksesnya.'
        }
        footer={
          <>
            <button type="button" onClick={closeForm} className={secondaryButtonClass}>
              Batal
            </button>
            <button
              type="submit"
              form="user-form"
              disabled={isSaving}
              className={primaryButtonClass}
            >
              {isSaving ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : null}
              {editingUser ? 'Simpan Perubahan' : 'Tambah Pengguna'}
            </button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSubmit} className="space-y-4">
          {formError ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {formError}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="user_name" className={labelClass}>
                Nama Lengkap
              </label>
              <input
                id="user_name"
                type="text"
                value={formValues.name}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                className={fieldClass}
                placeholder="Nama pengguna"
                maxLength={255}
                required
              />
              {fieldErrors.name?.[0] ? (
                <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.name[0]}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="user_email" className={labelClass}>
                Email
              </label>
              <input
                id="user_email"
                type="email"
                value={formValues.email}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                className={fieldClass}
                placeholder="nama@sekolah.sch.id"
                maxLength={255}
                required
              />
              {fieldErrors.email?.[0] ? (
                <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.email[0]}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="user_password" className={labelClass}>
                Password
                {editingUser ? (
                  <span className="font-normal text-body"> (opsional)</span>
                ) : null}
              </label>
              <input
                id="user_password"
                type="password"
                value={formValues.password}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                className={fieldClass}
                placeholder={editingUser ? 'Kosongkan jika tetap' : 'Minimal 8 karakter'}
                autoComplete="new-password"
                minLength={editingUser ? undefined : 8}
                required={!editingUser}
              />
              {fieldErrors.password?.[0] ? (
                <p className="mt-1.5 text-xs text-rose-600">
                  {fieldErrors.password[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="user_role" className={labelClass}>
                Role
              </label>
              <select
                id="user_role"
                value={formValues.role}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    role: event.target.value as UserRole,
                  }))
                }
                className={fieldClass}
                required
              >
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
              </select>
              {fieldErrors.role?.[0] ? (
                <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.role[0]}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="user_identity" className={labelClass}>
              Identitas <span className="font-normal text-body">(opsional)</span>
            </label>
            <input
              id="user_identity"
              type="text"
              value={formValues.identity_info}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  identity_info: event.target.value,
                }))
              }
              className={fieldClass}
              placeholder="Contoh: XII RPL 1 atau Teknisi Jaringan"
              maxLength={255}
            />
            {fieldErrors.identity_info?.[0] ? (
              <p className="mt-1.5 text-xs text-rose-600">
                {fieldErrors.identity_info[0]}
              </p>
            ) : null}
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={deleteTarget !== null}
        onClose={closeDelete}
        onConfirm={handleDelete}
        title="Hapus Pengguna"
        description={`Akun ${deleteTarget?.name ?? ''} akan dihapus permanen. Akun yang memiliki riwayat tiket atau sedang digunakan tidak dapat dihapus.`}
        confirmLabel="Hapus Pengguna"
        isLoading={isDeleting}
        error={deleteError}
      />
    </div>
  )
}
