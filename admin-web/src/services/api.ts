import { envConfig } from '../config/env'
import {
  loginAdmin as loginAdminMock,
  updateAdminPassword as updateAdminPasswordMock,
  getDashboardOverview as getDashboardOverviewMock,
  getAdminUsers as getAdminUsersMock,
  saveAdminUser as saveAdminUserMock,
  getAdminStores as getAdminStoresMock,
  getAdminStoreDetail as getAdminStoreDetailMock,
  saveAdminStore as saveAdminStoreMock,
  transferAdminStores as transferAdminStoresMock,
  updateAdminStoreStatus as updateAdminStoreStatusMock,
  getAdminStoreDetail as checkAdminStoreDeleteRiskMock,
  getAdminVisits as getAdminVisitsMock,
  getAdminVisitDetail as getAdminVisitDetailMock,
  getAdminOperationLogs as getAdminOperationLogsMock,
  getAdminSettings as getAdminSettingsMock,
  updateAdminSettings as updateAdminSettingsMock
} from './mockApi'
import {
  loginAdminHttp,
  updateAdminPasswordHttp,
  getDashboardOverviewHttp,
  getAdminUsersHttp,
  saveAdminUserHttp,
  getAdminStoresHttp,
  getAdminStoreDetailHttp,
  saveAdminStoreHttp,
  transferAdminStoresHttp,
  updateAdminStoreStatusHttp,
  checkAdminStoreDeleteRiskHttp,
  getAdminVisitsHttp,
  getAdminVisitDetailHttp,
  getAdminOperationLogsHttp,
  getAdminSettingsHttp,
  updateAdminSettingsHttp
} from './httpApi'

function useMock() {
  return !!envConfig.useMockServices
}

export function loginAdmin(account = '', password = '') {
  if (useMock()) return loginAdminMock(account, password)
  return loginAdminHttp(account, password)
}

export function updateAdminPassword(payload: {
  account: string
  oldPassword: string
  newPassword: string
  confirmPassword: string
}) {
  if (useMock()) return updateAdminPasswordMock(payload)
  return updateAdminPasswordHttp(payload)
}

export function getDashboardOverview() {
  if (useMock()) return getDashboardOverviewMock()
  return getDashboardOverviewHttp()
}

export function getAdminUsers(keyword = '') {
  if (useMock()) return getAdminUsersMock(keyword)
  return getAdminUsersHttp(keyword)
}

export function saveAdminUser(payload: {
  id?: number
  account: string
  password?: string
  name: string
  phone: string
  region: string
  role: string
  status: string
}) {
  if (useMock()) return saveAdminUserMock(payload)
  return saveAdminUserHttp(payload)
}

export function getAdminStores(keyword = '') {
  if (useMock()) return getAdminStoresMock(keyword)
  return getAdminStoresHttp(keyword)
}

export function getAdminStoreDetail(storeId: number) {
  if (useMock()) return getAdminStoreDetailMock(storeId)
  return getAdminStoreDetailHttp(storeId)
}

export function saveAdminStore(payload: {
  id: number
  name: string
  contactName: string
  phone: string
  address: string
  status: string
}) {
  if (useMock()) return saveAdminStoreMock(payload)
  return saveAdminStoreHttp(payload)
}

export function transferAdminStores(payload: {
  storeIds: number[]
  fromUserId: number
  targetUserId: number
  reason: string
  operatedBy?: string
}) {
  if (useMock()) return transferAdminStoresMock(payload)
  return transferAdminStoresHttp(payload)
}

export function updateAdminStoreStatus(payload: {
  id: number
  status: string
  reason?: string
  operatedBy?: string
}) {
  if (useMock()) return updateAdminStoreStatusMock(payload)
  return updateAdminStoreStatusHttp(payload)
}

export async function checkAdminStoreDeleteRisk(storeId: number) {
  if (useMock()) {
    const store = await checkAdminStoreDeleteRiskMock(storeId)
    return {
      store,
      canDelete: false,
      blockers: ['当前为本地模拟数据'],
      recommendation: '演示环境建议使用停用/启用管理门店生命周期'
    }
  }
  return checkAdminStoreDeleteRiskHttp(storeId)
}

export function getAdminVisits(keyword = '') {
  if (useMock()) return getAdminVisitsMock(keyword)
  return getAdminVisitsHttp(keyword)
}

export function getAdminVisitDetail(visitId: number) {
  if (useMock()) return getAdminVisitDetailMock(visitId)
  return getAdminVisitDetailHttp(visitId)
}

export function getAdminOperationLogs(keyword = '') {
  if (useMock()) return getAdminOperationLogsMock(keyword)
  return getAdminOperationLogsHttp(keyword)
}

export function getAdminSettings() {
  if (useMock()) return getAdminSettingsMock()
  return getAdminSettingsHttp()
}

export function updateAdminSettings(settings: any[]) {
  if (useMock()) return updateAdminSettingsMock(settings)
  return updateAdminSettingsHttp(settings)
}
