const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

const getToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('iris_token')
}

async function req(path: string, options: RequestInit = {}) {
  const token = getToken()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  Object.assign(headers, options.headers || {})
  const res = await fetch(`${API}${path}`, { ...options, headers })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const authApi = {
  register: (body: object) => req('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (email: string, password: string) => req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => req('/auth/me'),
  updateProfile: (body: object) => req('/auth/update-profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (currentPassword: string, newPassword: string) => req('/auth/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) }),
}

export const incidentsApi = {
  getAll: (params?: Record<string, string>) => req(`/incidents${params ? '?' + new URLSearchParams(params) : ''}`),
  getById: (id: string) => req(`/incidents/${id}`),
  getStats: () => req('/incidents/stats'),
  report: (body: object) => req('/incidents', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: object) => req(`/incidents/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  verify: (id: string, body?: object) => req(`/incidents/${id}/verify`, { method: 'PUT', body: JSON.stringify(body || {}) }),
  assign: (id: string, responderIds: string[]) => req(`/incidents/${id}/assign`, { method: 'PUT', body: JSON.stringify({ responderIds }) }),
  resolve: (id: string, body?: object) => req(`/incidents/${id}/resolve`, { method: 'PUT', body: JSON.stringify(body || {}) }),
  delete: (id: string) => req(`/incidents/${id}`, { method: 'DELETE' }),
}

export const contributionsApi = {
  submit: (body: object) => req('/contributions', { method: 'POST', body: JSON.stringify(body) }),
  getMy: () => req('/contributions/my'),
  getByIncident: (id: string) => req(`/contributions/incident/${id}`),
  getAll: (params?: Record<string, string>) => req(`/contributions${params ? '?' + new URLSearchParams(params) : ''}`),
  verify: (id: string) => req(`/contributions/${id}/verify`, { method: 'PUT' }),
  updateStatus: (id: string, status: string) => req(`/contributions/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
}

export const newsApi = {
  getAll: (params?: Record<string, string>) => req(`/news${params ? '?' + new URLSearchParams(params) : ''}`),
  getById: (id: string) => req(`/news/${id}`),
  publish: (body: object) => req('/news', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: object) => req(`/news/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: string) => req(`/news/${id}`, { method: 'DELETE' }),
}

export const usersApi = {
  getAll: (params?: Record<string, string>) => req(`/users${params ? '?' + new URLSearchParams(params) : ''}`),
  getResponders: (state?: string) => req(`/users/responders${state ? `?state=${state}` : ''}`),
  getStats: () => req('/users/stats/summary'),
  getById: (id: string) => req(`/users/${id}`),
  setStatus: (id: string, isActive: boolean) => req(`/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ isActive }) }),
  setRole: (id: string, role: string) => req(`/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
}

export const notificationsApi = {
  getAll: (unreadOnly = false) => req(`/notifications${unreadOnly ? '?unreadOnly=true' : ''}`),
  markRead: (id: string) => req(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => req('/notifications/read-all', { method: 'PUT' }),
}
