export const API_ORIGIN =
  import.meta.env.VITE_API_ORIGIN || 'https://medical-software-backend.onrender.com'

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || `${API_ORIGIN}/api/v1`

export const TOKEN_STORAGE_KEY = 'bhuj_admin_token'
export const USER_STORAGE_KEY = 'bhuj_admin_user'

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || ''
}

export function resolveMediaUrl(path) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path
  }
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`
}

export async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken()
  const isFormData = options.body instanceof FormData

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && !endpoint.startsWith('/auth/login')) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      localStorage.removeItem(USER_STORAGE_KEY)
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    throw new Error(data.message || 'Request failed')
  }
  return data
}
