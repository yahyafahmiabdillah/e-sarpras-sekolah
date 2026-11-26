export type UserRole = 'admin' | 'teknisi' | 'pelapor'

export type ComplaintStatus = 'pending' | 'in_progress' | 'resolved' | 'rejected'

export type UrgencyLevel = 'low' | 'medium' | 'high'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  role_label: string
  identity_info: string | null
  created_at: string | null
  updated_at: string | null
}

export interface Room {
  id: number
  name: string
  location_detail: string
  complaints_count?: number
  created_at: string | null
  updated_at: string | null
}

export interface Category {
  id: number
  name: string
  complaints_count?: number
  created_at: string | null
  updated_at: string | null
}

export interface ComplaintLog {
  id: number
  complaint_id: number
  status: ComplaintStatus
  status_label: string
  note: string | null
  user: User
  created_at: string | null
}

export interface Complaint {
  id: number
  ticket_code: string
  user_id: number
  technician_id: number | null
  room_id: number
  category_id: number
  item_name: string
  description: string
  urgency: UrgencyLevel
  urgency_label: string
  status: ComplaintStatus
  status_label: string
  photo_before_url: string | null
  photo_after_url: string | null
  admin_note: string | null
  resolved_at: string | null
  created_at: string | null
  updated_at: string | null
  user?: User
  technician?: User | null
  room?: Room
  category?: Category
  logs?: ComplaintLog[]
}

export interface DashboardStats {
  total: number
  pending: number
  in_progress: number
  resolved: number
  rejected: number
}

export interface DashboardData {
  stats: DashboardStats
  latest_complaints: Complaint[]
}

export interface ReferenceData {
  rooms: Room[]
  categories: Category[]
  technicians: User[]
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface PaginationLinks {
  first: string | null
  last: string | null
  prev: string | null
  next: string | null
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
  links: PaginationLinks
}

export interface ApiResponse<T> {
  message?: string
  data: T
}

export interface LoginResult {
  token: string
  token_type: string
  user: User
}

export interface ComplaintFormValues {
  room_id: string
  category_id: string
  item_name: string
  urgency: UrgencyLevel
  description: string
}
