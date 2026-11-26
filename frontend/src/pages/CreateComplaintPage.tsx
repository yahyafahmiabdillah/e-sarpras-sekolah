import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Camera,
  Check,
  ImagePlus,
  LoaderCircle,
  Send,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import api, {
  getApiErrorMessage,
  getApiFieldErrors,
} from '../services/api'
import {
  fieldClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from '../lib/styles'
import type {
  ApiResponse,
  Complaint,
  ComplaintFormValues,
  ReferenceData,
} from '../types'
import { LoadingState } from '../components/ui/LoadingState'

const initialValues: ComplaintFormValues = {
  room_id: '',
  category_id: '',
  item_name: '',
  urgency: 'medium',
  description: '',
}

const photoTips = [
  'Ambil foto dengan pencahayaan yang cukup.',
  'Pastikan bagian yang rusak terlihat jelas.',
  'Gunakan format JPG, PNG, atau WebP.',
  'Ukuran file maksimal 2MB.',
]

export function CreateComplaintPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [references, setReferences] = useState<ReferenceData | null>(null)
  const [values, setValues] = useState<ComplaintFormValues>(initialValues)
  const [photo, setPhoto] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [error, setError] = useState('')
  const [isLoadingReferences, setIsLoadingReferences] = useState(true)
  const [referenceError, setReferenceError] = useState('')
  const [referenceReloadKey, setReferenceReloadKey] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let isActive = true
    setIsLoadingReferences(true)
    setReferenceError('')

    api
      .get<ApiResponse<ReferenceData>>('/references')
      .then((response) => {
        if (isActive) {
          setReferences(response.data.data)
        }
      })
      .catch((requestError) => {
        if (isActive) {
          setReferenceError(getApiErrorMessage(requestError))
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingReferences(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [referenceReloadKey])

  useEffect(() => {
    if (!photo) {
      setPreviewUrl('')
      return
    }

    const objectUrl = URL.createObjectURL(photo)
    setPreviewUrl(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [photo])

  const updateField = <K extends keyof ComplaintFormValues>(
    key: K,
    value: ComplaintFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }))
    setFieldErrors((current) => ({ ...current, [key]: [] }))
    setError('')
  }

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setPhotoError('')
    setFieldErrors((current) => ({ ...current, photo_before: [] }))
    setError('')

    if (!file) {
      setPhoto(null)
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoError('Foto harus berformat JPG, PNG, atau WebP.')
      setPhoto(null)
      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Ukuran foto maksimal 2MB.')
      setPhoto(null)
      event.target.value = ''
      return
    }

    setPhoto(file)
  }

  const clearPhoto = () => {
    setPhoto(null)
    setPhotoError('')
    setFieldErrors((current) => ({ ...current, photo_before: [] }))

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const clientErrors: Record<string, string[]> = {}

    if (!values.room_id) {
      clientErrors.room_id = ['Ruangan wajib dipilih.']
    }

    if (!values.category_id) {
      clientErrors.category_id = ['Kategori wajib dipilih.']
    }

    if (!values.item_name.trim()) {
      clientErrors.item_name = ['Nama barang wajib diisi.']
    }

    if (!values.description.trim()) {
      clientErrors.description = ['Deskripsi kerusakan wajib diisi.']
    }

    if (!photo) {
      clientErrors.photo_before = ['Foto kerusakan wajib diunggah.']
    }

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors)
      setError('Lengkapi seluruh data laporan terlebih dahulu.')
      return
    }

    if (!photo) {
      return
    }

    setIsSubmitting(true)
    setError('')
    setFieldErrors({})

    const formData = new FormData()
    formData.append('room_id', values.room_id)
    formData.append('category_id', values.category_id)
    formData.append('item_name', values.item_name.trim())
    formData.append('description', values.description.trim())
    formData.append('urgency', values.urgency)
    formData.append('photo_before', photo)

    try {
      const response = await api.post<ApiResponse<Complaint>>('/complaints', formData)
      navigate(`/complaints/${response.data.data.id}`, {
        replace: true,
        state: { created: true },
      })
    } catch (requestError) {
      const errors = getApiFieldErrors(requestError)
      setFieldErrors(errors)
      setError(getApiErrorMessage(requestError))

      if (errors.photo_before?.[0]) {
        setPhotoError(errors.photo_before[0])
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/complaints"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Kembali ke daftar tiket
          </Link>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Laporkan Kerusakan
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-body">
            Isi informasi kerusakan secara jelas agar laporan dapat diverifikasi
            dan ditangani dengan tepat.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800">
          <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
          Foto kerusakan wajib
        </span>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700"
        >
          {error}
        </div>
      ) : null}

      {isLoadingReferences ? (
        <LoadingState label="Memuat data ruangan dan kategori" />
      ) : referenceError ? (
        <div className="flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-rose-700">{referenceError}</p>
          <button
            type="button"
            onClick={() => setReferenceReloadKey((current) => current + 1)}
            className={`${secondaryButtonClass} shrink-0`}
          >
            Coba lagi
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid items-start gap-6 xl:grid-cols-[1.35fr_1fr]">
            <section className="rounded-lg border border-line bg-surface p-5 sm:p-6">
              <div className="border-b border-line pb-4">
                <h3 className="text-sm font-semibold text-ink">Informasi Kerusakan</h3>
                <p className="mt-1 text-xs leading-5 text-body">
                  Data ini digunakan teknisi untuk memahami kebutuhan perbaikan.
                </p>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="room_id" className={labelClass}>
                    Ruangan
                  </label>
                  <select
                    id="room_id"
                    value={values.room_id}
                    onChange={(event) => updateField('room_id', event.target.value)}
                    className={fieldClass}
                    required
                  >
                    <option value="">Pilih ruangan</option>
                    {references?.rooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name} - {room.location_detail}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.room_id?.[0] ? (
                    <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.room_id[0]}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="category_id" className={labelClass}>
                    Kategori Barang
                  </label>
                  <select
                    id="category_id"
                    value={values.category_id}
                    onChange={(event) => updateField('category_id', event.target.value)}
                    className={fieldClass}
                    required
                  >
                    <option value="">Pilih kategori</option>
                    {references?.categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.category_id?.[0] ? (
                    <p className="mt-1.5 text-xs text-rose-600">
                      {fieldErrors.category_id[0]}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="item_name" className={labelClass}>
                    Nama Barang
                  </label>
                  <input
                    id="item_name"
                    type="text"
                    value={values.item_name}
                    onChange={(event) => updateField('item_name', event.target.value)}
                    className={fieldClass}
                    placeholder="Contoh: Proyektor Epson EB-X06"
                    maxLength={255}
                    required
                  />
                  {fieldErrors.item_name?.[0] ? (
                    <p className="mt-1.5 text-xs text-rose-600">
                      {fieldErrors.item_name[0]}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="urgency" className={labelClass}>
                    Tingkat Urgensi
                  </label>
                  <select
                    id="urgency"
                    value={values.urgency}
                    onChange={(event) =>
                      updateField(
                        'urgency',
                        event.target.value as ComplaintFormValues['urgency'],
                      )
                    }
                    className={fieldClass}
                    required
                  >
                    <option value="low">Rendah</option>
                    <option value="medium">Sedang</option>
                    <option value="high">Tinggi</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="description" className={labelClass}>
                  Deskripsi Kerusakan
                </label>
                <textarea
                  id="description"
                  value={values.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  rows={5}
                  maxLength={5000}
                  className={textareaClass}
                  placeholder="Jelaskan kondisi kerusakan, kapan terjadi, dan dampaknya terhadap kegiatan belajar."
                  required
                />
                {fieldErrors.description?.[0] ? (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {fieldErrors.description[0]}
                  </p>
                ) : null}
              </div>
            </section>

            <div className="space-y-6">
              <section className="rounded-lg border border-line bg-surface p-5">
                <div className="flex items-center gap-2">
                  <ImagePlus className="h-4 w-4 text-brand" strokeWidth={1.75} />
                  <h3 className="text-sm font-semibold text-ink">Foto Kerusakan</h3>
                </div>
                <p className="mt-1 text-xs leading-5 text-body">
                  Unggah satu foto yang memperlihatkan kondisi barang atau fasilitas.
                </p>

                <label
                  htmlFor="photo_before"
                  className="mt-4 block cursor-pointer overflow-hidden rounded-md border border-dashed border-line bg-slate-50 transition-colors hover:border-brand/40 hover:bg-brand-soft/40"
                >
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Pratinjau foto kerusakan"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 px-5 text-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-surface text-slate-500">
                        <UploadCloud className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <p className="text-sm font-semibold text-ink">Pilih foto kerusakan</p>
                      <p className="text-xs leading-5 text-body">
                        Klik untuk membuka file. JPG, PNG, atau WebP maksimal 2MB.
                      </p>
                    </div>
                  )}
                </label>

                <input
                  ref={fileInputRef}
                  id="photo_before"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />

                {photo ? (
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-xs text-body">
                      {photo.name}{' '}
                      <span className="text-slate-500">
                        ({Math.max(photo.size / 1024 / 1024, 0.01).toFixed(2)} MB)
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Hapus
                    </button>
                  </div>
                ) : null}

                {photoError || fieldErrors.photo_before?.[0] ? (
                  <p className="mt-2 text-xs text-rose-600">
                    {photoError || fieldErrors.photo_before?.[0]}
                  </p>
                ) : null}
              </section>

              <section className="rounded-lg border border-line bg-slate-50/70 p-5">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-body" strokeWidth={1.75} />
                  <h3 className="text-sm font-semibold text-ink">Panduan Foto</h3>
                </div>
                <ul className="mt-3 space-y-2">
                  {photoTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2 text-xs leading-5 text-body">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand"
                        strokeWidth={2}
                      />
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 rounded-lg border border-line bg-surface px-4 py-3">
            <Link to="/complaints" className={secondaryButtonClass}>
              Batal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className={primaryButtonClass}
            >
              {isSubmitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Send className="h-4 w-4" strokeWidth={1.75} />
              )}
              {isSubmitting ? 'Mengirim laporan...' : 'Kirim Laporan'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
