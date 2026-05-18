const ADMIN_AUTH_KEY = 'binglang-patrol-admin-auth'

export type AdminUser = {
  id: number
  account?: string
  name: string
  role: string
}

export type AdminSession = {
  token: string
  user: AdminUser
}

export function getAdminSession(): AdminSession | null {
  const raw = window.localStorage.getItem(ADMIN_AUTH_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as AdminSession
  } catch (error) {
    window.localStorage.removeItem(ADMIN_AUTH_KEY)
    return null
  }
}

export function saveAdminSession(session: AdminSession) {
  window.localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(session))
}

export function clearAdminSession() {
  window.localStorage.removeItem(ADMIN_AUTH_KEY)
}

export function isAdminLoggedIn() {
  return !!getAdminSession()
}
