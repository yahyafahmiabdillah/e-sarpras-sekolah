import { useState, type FormEvent } from 'react'
import { LoaderCircle, UserPlus, XCircle } from 'lucide-react'
import api, { getApiErrorMessage } from '../../services/api'
import {
  dangerButtonClass,
  fieldClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from '../../lib/styles'
import type { ApiResponse, Complaint, User } from '../../types'
import { Modal } from '../ui/Modal'

interface AdminComplaintQuickActionsProps {
  complaint: Complaint
  technicians: User[]
  onCompleted: (message: string) => void
}

export function AdminComplaintQuickActions({
  complaint,
  technicians,
  onCompleted,
}: AdminComplaintQuickActionsProps) {
  const [assignOpen, setAssignOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [technicianId, setTechnicianId] = useState('')
  const [adminNote, setAdminNote] = useState('')
  const [rejectNote, setRejectNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (complaint.status !== 'pending') {
    return <span className="text-xs text-slate-400">Tidak ada aksi</span>
  }

  const openAssign = () => {
    setTechnicianId('')
    setAdminNote('')
    setError('')
    setAssignOpen(true)
  }

  const openReject = () => {
    setRejectNote('')
    setError('')
    setRejectOpen(true)
  }

  const closeModals = () => {
    if (isSubmitting) {
      return
    }

    setAssignOpen(false)
    setRejectOpen(false)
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
      await api.patch<ApiResponse<Complaint>>(`/complaints/${complaint.id}/assign`, {
        technician_id: Number(technicianId),
        admin_note: adminNote.trim() || null,
      })
      setAssignOpen(false)
      onCompleted(`Tiket ${complaint.ticket_code} berhasil ditugaskan.`)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!rejectNote.trim()) {
      setError('Alasan penolakan wajib diisi.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      await api.patch<ApiResponse<Complaint>>(`/complaints/${complaint.id}/reject`, {
        admin_note: rejectNote.trim(),
      })
      setRejectOpen(false)
      onCompleted(`Tiket ${complaint.ticket_code} berhasil ditolak.`)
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
    <div
      className="flex items-center gap-1.5"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={openAssign}
        className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-surface px-2 text-xs font-semibold text-ink transition-colors hover:bg-slate-50"
      >
        <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
        Tugaskan
      </button>
      <button
        type="button"
        onClick={openReject}
        className="inline-flex h-8 items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
      >
        <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
        Tolak
      </button>

      <Modal
        open={assignOpen}
        onClose={closeModals}
        title="Tugaskan Teknisi"
        description={`Pilih teknisi untuk tiket ${complaint.ticket_code}.`}
        footer={
          <>
            <button type="button" onClick={closeModals} className={secondaryButtonClass}>
              Batal
            </button>
            <button
              type="submit"
              form={`admin-assign-form-${complaint.id}`}
              disabled={isSubmitting}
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
        <form
          id={`admin-assign-form-${complaint.id}`}
          onSubmit={handleAssign}
          className="space-y-4"
        >
          {errorBanner}

          <div>
            <label htmlFor={`admin-technician-${complaint.id}`} className={labelClass}>
              Teknisi
            </label>
            <select
              id={`admin-technician-${complaint.id}`}
              value={technicianId}
              onChange={(event) => setTechnicianId(event.target.value)}
              className={fieldClass}
              required
            >
              <option value="">Pilih teknisi</option>
              {technicians.map((technician) => (
                <option key={technician.id} value={technician.id}>
                  {technician.name}
                  {technician.identity_info ? ` - ${technician.identity_info}` : ''}
                </option>
              ))}
            </select>
            {technicians.length === 0 ? (
              <p className="mt-1.5 text-xs text-rose-600">
                Belum ada akun teknisi yang tersedia.
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor={`admin-note-${complaint.id}`} className={labelClass}>
              Catatan admin <span className="font-normal text-body">(opsional)</span>
            </label>
            <textarea
              id={`admin-note-${complaint.id}`}
              value={adminNote}
              onChange={(event) => setAdminNote(event.target.value)}
              rows={3}
              maxLength={2000}
              className={textareaClass}
              placeholder="Contoh: prioritaskan pengecekan hari ini."
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={rejectOpen}
        onClose={closeModals}
        title="Tolak Laporan"
        description={`Laporan ${complaint.ticket_code} akan ditolak.`}
        footer={
          <>
            <button type="button" onClick={closeModals} className={secondaryButtonClass}>
              Batal
            </button>
            <button
              type="submit"
              form={`admin-reject-form-${complaint.id}`}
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
        <form
          id={`admin-reject-form-${complaint.id}`}
          onSubmit={handleReject}
          className="space-y-4"
        >
          {errorBanner}

          <div>
            <label htmlFor={`admin-reject-note-${complaint.id}`} className={labelClass}>
              Alasan penolakan
            </label>
            <textarea
              id={`admin-reject-note-${complaint.id}`}
              value={rejectNote}
              onChange={(event) => setRejectNote(event.target.value)}
              rows={4}
              maxLength={2000}
              className={textareaClass}
              placeholder="Jelaskan alasan laporan tidak dapat diproses."
              required
            />
          </div>
        </form>
      </Modal>
    </div>
  )
}
