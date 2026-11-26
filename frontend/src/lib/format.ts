import type { ComplaintStatus, UserRole } from '../types'

export const roleLabels: Record<UserRole, string> = {
  admin: 'Administrator',
  teknisi: 'Teknisi',
  pelapor: 'Pelapor',
}

export const statusLabels: Record<ComplaintStatus, string> = {
  pending: 'Menunggu',
  in_progress: 'Diproses',
  resolved: 'Selesai',
  rejected: 'Ditolak',
}

export const statusOrder: ComplaintStatus[] = [
  'pending',
  'in_progress',
  'resolved',
  'rejected',
]

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value)
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return 'Belum tersedia'
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return 'Belum tersedia'
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
  }).format(new Date(value))
}

export function formatToday(): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
