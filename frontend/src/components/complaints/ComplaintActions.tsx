import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  CircleCheckBig,
  ImagePlus,
  LoaderCircle,
  Play,
  Trash2,
  Wrench,
  XCircle,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api, { getApiErrorMessage } from '../../services/api'
import {
  dangerButtonClass,
  fieldClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from '../../lib/styles'
import type { ApiResponse, Complaint, ReferenceData, User } from '../../types'
import { Modal } from '../ui/Modal'

type ActionModal = 'assign' | 'reject' | 'start' | 'resolve' | null

interface ComplaintActionsProps {
  complaint: Complaint
  onUpdated: (complaint: Complaint) => void
}

export function ComplaintActions({ complaint, onUpdated }: ComplaintActionsProps) {
  const { user } = useAuth()
  const photoAfterInputRef = useRef<HTMLInputElement>(null)
  const [modal, setModal] = useState<ActionModal>(null)
  const [technicians, setTechnicians] = useState<User[]>([])
  const [technicianId, setTechnicianId] = useState('')
  const [assignNote, setAssignNote] = useState('')
  const [rejectNote, setRejectNote] = useState('')
  const [resolveNote, setResolveNote] = useState('')
  const [photoAfter, setPhotoAfter] = useState<File | null>(null)
  const [photoAfterPreview, setPhotoAfterPreview] = useState('')
  const [referenceLoading, setReferenceLoading] = useState(false)
  const [referenceError, setReferenceError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const isAdmin = user?.role === 'admin'
  const isAssignedTechnician =
    user?.role === 'teknisi' && complaint.technician_id === user.id
  const canAssign = isAdmin && complaint.status === 'pending'
  const canStart = isAssignedTechnician && complaint.status === 'pending'
  const canResolve = isAssignedTechnician && complaint.status === 'in_progress'
  const hasActions = canAssign || canStart || canResolve

  useEffect(() => {
    if (!canAssign) {
      return
    }

    let isActive = true
    setReferenceLoading(true)
    setReferenceError('')

    api
      .get<ApiResponse<ReferenceData>>('/references')
      .then((response) => {
        if (isActive) {
          setTechnicians(response.data.data.technicians)
        }
      })
      .catch(() => {
        if (isActive) {
          setReferenceError('Daftar teknisi gagal dimuat. Silakan coba lagi.')
        }
      })
      .finally(() => {
        if (isActive) {
          setReferenceLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [canAssign])

  useEffect(() => {
    if (!photoAfter) {
      setPhotoAfterPreview('')
      return
    }

    const objectUrl = URL.createObjectURL(photoAfter)
    setPhotoAfterPreview(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [photoAfter])

  if (!hasActions) {
    return null
  }

  const openModal = (nextModal: ActionModal) => {
    setError('')
    setTechnicianId('')
    setAssignNote('')
    setRejectNote('')
    setResolveNote('')
    setPhotoAfter(null)
    setModal(nextModal)
  }

  const closeModal = () => {
    if (isSubmitting) {
      return
    }

    setModal(null)
    setError('')
  }

  const handleAssign = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!technicianId) {
      setError('Pilih teknisi yang akan menangani tiket ini.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await api.patch<ApiResponse<Complaint>>(
        `/complaints/${complaint.id}/assign`,
        {
          technician_id: Number(technicianId),
          admin_note: assignNote.trim() || null,
        },
      )
      onUpdated(response.data.data)
      setModal(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!rejectNote.trim()) {
      setError('Catatan penolakan wajib diisi.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await api.patch<ApiResponse<Complaint>>(
        `/complaints/${complaint.id}/reject`,
        { admin_note: rejectNote.trim() },
      )
      onUpdated(response.data.data)
      setModal(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStart = async () => {
    setIsSubmitting(true)
    setError('')

    try {
      const response = await api.patch<ApiResponse<Complaint>>(
        `/complaints/${complaint.id}/start`,
      )
      onUpdated(response.data.data)
      setModal(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResolve = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!photoAfter) {
      setError('Foto hasil perbaikan wajib diunggah.')
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(photoAfter.type)) {
      setError('Foto harus berformat JPG, PNG, atau WebP.')
      return
    }

    if (photoAfter.size > 2 * 1024 * 1024) {
      setError('Ukuran foto maksimal 2MB.')
      return
    }

    if (!resolveNote.trim()) {
      setError('Catatan perbaikan wajib diisi.')
      return
    }

    setIsSubmitting(true)
    setError('')

    const formData = new FormData()
    formData.append('photo_after', photoAfter)
    formData.append('note', resolveNote.trim())

    try {
      const response = await api.post<ApiResponse<Complaint>>(
        `/complaints/${complaint.id}/resolve`,
        formData,
      )
      onUpdated(response.data.data)
      setModal(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const errorBanner = error ? (
    <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {error}
    </div>
  ) : null

  return (
    <>
      <section className="rounded-lg border border-line bg-surface p-5">
        <div className="flex items-center gap-2">
          <Wrench className="h-4 w-4 text-brand" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">
            {user?.role === 'teknisi' ? 'Tindakan Teknisi' : 'Tindakan'}
          </h2>
        </div>
        <p className="mt-1 text-xs leading-5 text-body">
          Tindakan yang tersedia mengikuti peran dan status tiket saat ini.
        </p>

        <div className="mt-4 space-y-2">
          {canAssign ? (
            <>
              <button
                type="button"
                onClick={() => openModal('assign')}
                className={`${primaryButtonClass} w-full`}
              >
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                Validasi &amp; Tugaskan
              </button>
              <button
                type="button"
                onClick={() => openModal('reject')}
                className={`${dangerButtonClass} w-full`}
              >
                <XCircle className="h-4 w-4" strokeWidth={1.75} />
                Tolak Laporan
              </button>
            </>
          ) : null}

          {canStart ? (
            <button
              type="button"
              onClick={() => openModal('start')}
              className={`${primaryButtonClass} w-full`}
            >
              <Play className="h-4 w-4" strokeWidth={1.75} />
              Mulai Perbaikan
            </button>
          ) : null}

          {canResolve ? (
            <button
              type="button"
              onClick={() => openModal('resolve')}
              className={`${primaryButtonClass} w-full`}
            >
              <CircleCheckBig className="h-4 w-4" strokeWidth={1.75} />
              Selesaikan Perbaikan
            </button>
          ) : null}
        </div>
      </section>

      <Modal
        open={modal === 'assign'}
        onClose={closeModal}
        title="Validasi & Tugaskan Tiket"
        description="Pilih teknisi yang akan menangani laporan ini."
        footer={
          <>
            <button type="button" onClick={closeModal} className={secondaryButtonClass}>
              Batal
            </button>
            <button
              type="submit"
              form="assign-complaint-form"
              disabled={isSubmitting || referenceLoading}
              className={primaryButtonClass}
            >
              {isSubmitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : null}
              Simpan Penugasan
            </button>
          </>
        }
      >
        <form id="assign-complaint-form" onSubmit={handleAssign} className="space-y-4">
          {errorBanner}

          <div>
            <label htmlFor="technician_id" className={labelClass}>
              Teknisi
            </label>
            <select
              id="technician_id"
              value={technicianId}
              onChange={(event) => setTechnicianId(event.target.value)}
              className={fieldClass}
              disabled={referenceLoading}
              required
            >
              <option value="">
                {referenceLoading ? 'Memuat teknisi...' : 'Pilih teknisi'}
              </option>
              {technicians.map((technician) => (
                <option key={technician.id} value={technician.id}>
                  {technician.name}
                  {technician.identity_info ? ` - ${technician.identity_info}` : ''}
                </option>
              ))}
            </select>
            {referenceError ? (
              <p className="mt-1.5 text-xs text-rose-600">{referenceError}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="assign_note" className={labelClass}>
              Catatan admin <span className="font-normal text-body">(opsional)</span>
            </label>
            <textarea
              id="assign_note"
              value={assignNote}
              onChange={(event) => setAssignNote(event.target.value)}
              rows={3}
              maxLength={2000}
              className={textareaClass}
              placeholder="Contoh: prioritaskan pengecekan hari ini."
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={modal === 'reject'}
        onClose={closeModal}
        title="Tolak Laporan"
        description="Laporan yang ditolak tidak akan diproses lebih lanjut."
        footer={
          <>
            <button type="button" onClick={closeModal} className={secondaryButtonClass}>
              Batal
            </button>
            <button
              type="submit"
              form="reject-complaint-form"
              disabled={isSubmitting}
              className={dangerButtonClass}
            >
              {isSubmitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : null}
              Tolak Laporan
            </button>
          </>
        }
      >
        <form id="reject-complaint-form" onSubmit={handleReject} className="space-y-4">
          {errorBanner}

          <div>
            <label htmlFor="reject_note" className={labelClass}>
              Catatan penolakan
            </label>
            <textarea
              id="reject_note"
              value={rejectNote}
              onChange={(event) => setRejectNote(event.target.value)}
              rows={4}
              maxLength={2000}
              className={textareaClass}
              placeholder="Jelaskan alasan laporan ditolak."
              required
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={modal === 'start'}
        onClose={closeModal}
        title="Mulai Perbaikan"
        description="Status tiket akan berubah menjadi Diproses."
        footer={
          <>
            <button type="button" onClick={closeModal} className={secondaryButtonClass}>
              Batal
            </button>
            <button
              type="button"
              onClick={handleStart}
              disabled={isSubmitting}
              className={primaryButtonClass}
            >
              {isSubmitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Play className="h-4 w-4" strokeWidth={1.75} />
              )}
              Mulai Perbaikan
            </button>
          </>
        }
      >
        {errorBanner}
        <p className="text-sm leading-6 text-body">
          Pastikan Anda sudah menuju lokasi dan siap menangani kerusakan pada tiket{' '}
          <span className="font-mono font-semibold text-ink">
            {complaint.ticket_code}
          </span>
          .
        </p>
      </Modal>

      <Modal
        open={modal === 'resolve'}
        onClose={closeModal}
        title="Selesaikan Perbaikan"
        description="Unggah dokumentasi hasil perbaikan dan tuliskan catatan."
        footer={
          <>
            <button type="button" onClick={closeModal} className={secondaryButtonClass}>
              Batal
            </button>
            <button
              type="submit"
              form="resolve-complaint-form"
              disabled={isSubmitting}
              className={primaryButtonClass}
            >
              {isSubmitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : null}
              Tandai Selesai
            </button>
          </>
        }
      >
        <form id="resolve-complaint-form" onSubmit={handleResolve} className="space-y-4">
          {errorBanner}

          <div>
            <label htmlFor="photo_after" className={labelClass}>
              <span className="inline-flex items-center gap-1.5">
                <ImagePlus className="h-3.5 w-3.5 text-brand" strokeWidth={1.75} />
                Foto hasil perbaikan
              </span>
            </label>
            <input
              ref={photoAfterInputRef}
              id="photo_after"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                setPhotoAfter(event.target.files?.[0] ?? null)
                setError('')
              }}
              className="block w-full cursor-pointer rounded-md border border-line bg-surface text-sm text-body file:mr-3 file:border-0 file:border-r file:border-line file:bg-slate-50 file:px-3 file:py-2.5 file:text-sm file:font-semibold file:text-ink hover:file:bg-slate-100"
              required
            />
            <p className="mt-1.5 text-xs text-body">
              Format JPG, PNG, atau WebP. Maksimal 2MB.
            </p>

            {photoAfterPreview ? (
              <div className="relative mt-3 overflow-hidden rounded-md border border-line bg-slate-100">
                <img
                  src={photoAfterPreview}
                  alt="Pratinjau foto hasil perbaikan"
                  className="aspect-[4/3] w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoAfter(null)

                    if (photoAfterInputRef.current) {
                      photoAfterInputRef.current.value = ''
                    }
                  }}
                  className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md border border-white/30 bg-slate-950/55 px-2 py-1 text-xs font-semibold text-white hover:bg-slate-950/70"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Hapus foto
                </button>
              </div>
            ) : null}
          </div>

          <div>
            <label htmlFor="resolve_note" className={labelClass}>
              Catatan tindakan teknis
            </label>
            <textarea
              id="resolve_note"
              value={resolveNote}
              onChange={(event) => setResolveNote(event.target.value)}
              rows={4}
              maxLength={2000}
              className={textareaClass}
              placeholder="Jelaskan komponen yang diperbaiki, tindakan teknis, dan hasil pengujian."
              required
            />
          </div>
        </form>
      </Modal>
    </>
  )
}
