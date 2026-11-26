import { useEffect, useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  LoaderCircle,
  Pencil,
  Plus,
  Tags,
  Trash2,
  X,
} from 'lucide-react'
import api, { getApiErrorMessage, getApiFieldErrors } from '../../services/api'
import { formatNumber } from '../../lib/format'
import {
  fieldClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../lib/styles'
import type { ApiResponse, Category } from '../../types'
import { Modal } from '../../components/ui/Modal'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingState } from '../../components/ui/LoadingState'

export function ManageCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let isActive = true
    setIsLoading(true)
    setError('')

    api
      .get<ApiResponse<Category[]>>('/admin/categories')
      .then((response) => {
        if (isActive) {
          setCategories(response.data.data)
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
    setEditingCategory(null)
    setName('')
    setFormError('')
    setFieldErrors({})
    setFormOpen(true)
  }

  const openEdit = (category: Category) => {
    setEditingCategory(category)
    setName(category.name)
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

    try {
      if (editingCategory) {
        await api.put<ApiResponse<Category>>(
          `/admin/categories/${editingCategory.id}`,
          { name },
        )
        setNotice(`Kategori ${name} berhasil diperbarui.`)
      } else {
        await api.post<ApiResponse<Category>>('/admin/categories', { name })
        setNotice(`Kategori ${name} berhasil ditambahkan.`)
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

  const openDelete = (category: Category) => {
    setDeleteTarget(category)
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
      await api.delete(`/admin/categories/${deleteTarget.id}`)
      setNotice(`Kategori ${deleteTarget.name} berhasil dihapus.`)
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
            Master Data
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Kelola Kategori Barang
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-body">
            Kategori membantu pengelompokan laporan berdasarkan jenis barang atau
            fasilitas.
          </p>
        </div>

        <button type="button" onClick={openCreate} className={primaryButtonClass}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Tambah Kategori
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
            <h3 className="text-sm font-semibold text-ink">Daftar Kategori</h3>
            <p className="mt-0.5 text-xs text-body">
              {formatNumber(categories.length)} kategori terdaftar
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
            <LoadingState label="Memuat data kategori" />
          </div>
        ) : categories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-slate-50/80">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                    Kategori
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                    Jumlah Tiket
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Tags
                          className="h-4 w-4 shrink-0 text-slate-400"
                          strokeWidth={1.75}
                        />
                        <p className="text-sm font-semibold text-ink">{category.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-sm tabular-nums text-ink">
                      {formatNumber(category.complaints_count ?? 0)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-surface px-2 text-xs font-semibold text-ink hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(category)}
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
              icon={Tags}
              title="Belum ada kategori"
              description="Tambahkan kategori barang agar laporan lebih mudah dikelompokkan."
              action={
                <button type="button" onClick={openCreate} className={primaryButtonClass}>
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  Tambah Kategori
                </button>
              }
            />
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
        description="Gunakan nama kategori yang jelas dan singkat."
        size="sm"
        footer={
          <>
            <button type="button" onClick={closeForm} className={secondaryButtonClass}>
              Batal
            </button>
            <button
              type="submit"
              form="category-form"
              disabled={isSaving}
              className={primaryButtonClass}
            >
              {isSaving ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : null}
              {editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori'}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSubmit} className="space-y-4">
          {formError ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {formError}
            </div>
          ) : null}

          <div>
            <label htmlFor="category_name" className={labelClass}>
              Nama Kategori
            </label>
            <input
              id="category_name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldClass}
              placeholder="Contoh: Elektronik & Komputer"
              maxLength={255}
              required
            />
            {fieldErrors.name?.[0] ? (
              <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.name[0]}</p>
            ) : null}
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={deleteTarget !== null}
        onClose={closeDelete}
        onConfirm={handleDelete}
        title="Hapus Kategori"
        description={`Kategori ${deleteTarget?.name ?? ''} akan dihapus permanen. Kategori yang sudah digunakan pada tiket tidak dapat dihapus.`}
        confirmLabel="Hapus Kategori"
        isLoading={isDeleting}
        error={deleteError}
      />
    </div>
  )
}
