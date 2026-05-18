import { envConfig } from '../config/env'
import type { AdminSession } from '../utils/auth'

async function request<T>(path: string, payload?: Record<string, unknown>): Promise<T> {
  if (!envConfig.apiBaseUrl || envConfig.apiBaseUrl === 'mock') {
    throw new Error('后台远端接口尚未配置')
  }

  const method = payload ? 'POST' : 'GET'
  const response = await fetch(`${envConfig.apiBaseUrl}${path}`, {
    method,
    headers: payload
      ? {
          'Content-Type': 'application/json; charset=utf-8'
        }
      : undefined,
    body: payload ? JSON.stringify(payload) : undefined
  })

  if (!response.ok) {
    throw new Error(`请求失败：${response.status}`)
  }

  const result = await response.json()
  if (result.success === false) {
    throw new Error(result.message || '请求失败')
  }

  return result.data as T
}

export async function getDashboardOverviewHttp() {
  const data = await request<any>('/api/admin/dashboard/overview')
  if (Array.isArray(data)) return data

  return [
    { label: '门店总数', value: String(data?.totalStores ?? 0) },
    { label: '员工总数', value: String(data?.totalUsers ?? data?.employeeCount ?? 0) },
    { label: '今日巡店次数', value: String(data?.todayVisitCount ?? data?.todayVisits ?? 0) }
  ]
}

export async function loginAdminHttp(account: string, password: string) {
  return request<AdminSession>('/api/admin/login', { account, password })
}

export async function updateAdminPasswordHttp(payload: {
  account: string
  oldPassword: string
  newPassword: string
  confirmPassword: string
}) {
  return request<{ changed: boolean }>('/api/admin/password/update', payload)
}

export async function getAdminUsersHttp(keyword = '') {
  return request<{ records: any[]; total: number }>('/api/admin/user/page', { keyword })
}

export async function saveAdminUserHttp(payload: {
  id?: number
  account: string
  password?: string
  name: string
  phone: string
  region: string
  role: string
  status: string
}) {
  return request<{ user: any; created: boolean }>('/api/admin/user/save', payload)
}

export async function getAdminStoresHttp(keyword = '') {
  return request<{ records: any[]; total: number }>('/api/admin/store/page', { keyword })
}

export async function getAdminStoreDetailHttp(storeId: number) {
  return request<any>(`/api/admin/store/detail?storeId=${storeId}`)
}

export async function saveAdminStoreHttp(payload: {
  id: number
  name: string
  contactName: string
  phone: string
  address: string
  status: string
}) {
  return request<{ store: any }>('/api/admin/store/save', payload)
}

export async function transferAdminStoresHttp(payload: {
  storeIds: number[]
  fromUserId: number
  targetUserId: number
  reason: string
  operatedBy?: string
}) {
  return request<any>('/api/admin/store/transfer', payload)
}

export async function updateAdminStoreStatusHttp(payload: {
  id: number
  status: string
  reason?: string
  operatedBy?: string
}) {
  return request<{ store: any; changed: boolean }>('/api/admin/store/status', payload)
}

export async function checkAdminStoreDeleteRiskHttp(storeId: number) {
  return request<{ store: any; canDelete: boolean; blockers: string[]; recommendation: string }>(
    '/api/admin/store/delete-check',
    { id: storeId }
  )
}

export async function getAdminVisitsHttp(keyword = '') {
  return request<{ records: any[]; total: number }>('/api/admin/visit/page', { keyword })
}

export async function getAdminVisitDetailHttp(visitId: number) {
  return request<any>(`/api/admin/visit/detail?visitId=${visitId}`)
}

export async function getAdminOperationLogsHttp(keyword = '') {
  return request<{ records: any[]; total: number }>('/api/admin/log/page', { keyword })
}

export async function getAdminSettingsHttp() {
  return request<any[]>('/api/admin/config/detail')
}

export async function updateAdminSettingsHttp(settings: any[]) {
  return request<{ updatedCount: number; settings: any[] }>('/api/admin/config/update', { settings })
}
