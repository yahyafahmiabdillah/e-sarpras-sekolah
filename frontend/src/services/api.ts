import axios from 'axios'

export const AUTH_TOKEN_KEY = 'e-sarpras.auth-token'
export const UNAUTHORIZED_EVENT = 'e-sarpras:unauthorized'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api',
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem(AUTH_TOKEN_KEY)
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }

    return Promise.reject(error)
  },
)

interface LaravelErrorPayload {
  message?: string
  errors?: Record<string, string[]>
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as LaravelErrorPayload | undefined
    const firstValidationMessage = payload?.errors
      ? Object.values(payload.errors).flat()[0]
      : undefined

    return (
      firstValidationMessage ??
      payload?.message ??
      error.message ??
      'Terjadi kesalahan saat menghubungi server.'
    )
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Terjadi kesalahan yang tidak diketahui.'
}

export function getApiFieldErrors(error: unknown): Record<string, string[]> {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as LaravelErrorPayload | undefined

    return payload?.errors ?? {}
  }

  return {}
}

export default api
