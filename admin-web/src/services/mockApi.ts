import {
  employeeList,
  storeList,
  visitRecordList,
  systemSettings
} from '../mock-data'
import type { AdminSession } from '../utils/auth'

function clone<T>(data: T): T {
  return JSON.parse(JSON.stringify(data))
}

function wait<T>(result: T, delay = 120): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(clone(result)), delay)
  })
}

let editableSettings = clone(systemSettings)
let editableEmployees = clone(employeeList)
let editableStores = clone(storeList)
let editableVisits = clone(visitRecordList)
let adminPassword = '123456'

function recomputeEmployeeStoreCounts() {
  editableEmployees = editableEmployees.map((employee) => ({
    ...employee,
    storeCount: editableStores.filter((store) => store.ownerId === employee.id).length
  }))
}

function buildStoreSummary(store: any) {
  return {
    id: store.id,
    ownerId: store.ownerId,
    name: store.name,
    ownerName: store.ownerName,
    contactName: store.contactName,
    phone: store.phone,
    address: store.address,
    openedAt: store.openedAt,
    lastVisitAt: store.lastVisitAt,
    status: store.status,
    patrolDays: store.patrolDays
  }
}

export async function loginAdmin(account: string, password: string): Promise<AdminSession> {
  if (account.trim() !== 'admin' || password.trim() !== adminPassword) {
    throw new Error('账号或密码不正确')
  }

  return wait({
    token: 'mock-admin-token',
    user: {
      id: 9001,
      account: 'admin',
      name: '系统管理员',
      role: '后台系统管理员'
    }
  })
}

export async function updateAdminPassword(payload: {
  account: string
  oldPassword: string
  newPassword: string
  confirmPassword: string
}) {
  if (payload.account.trim() !== 'admin') {
    throw new Error('只能修改当前后台系统管理员账号密码')
  }
  if (payload.oldPassword.trim() !== adminPassword) {
    throw new Error('原密码不正确')
  }
  if (payload.newPassword.trim().length < 6) {
    throw new Error('密码长度不能少于 6 位')
  }
  if (payload.newPassword.trim() !== payload.confirmPassword.trim()) {
    throw new Error('两次输入的新密码不一致')
  }
  adminPassword = payload.newPassword.trim()
  return wait({ changed: true })
}

export async function getDashboardOverview() {
  return wait([
    { label: '门店总数', value: `${editableStores.length}` },
    { label: '员工总数', value: `${editableEmployees.length}` },
    { label: '今日巡店次数', value: `${editableVisits.length}` }
  ])
}

export async function getAdminUsers(keyword = '') {
  const text = keyword.trim()
  const records = editableEmployees.filter((item) => {
    if (!text) return true
    return item.name.includes(text) || item.phone.includes(text) || item.region.includes(text) || String(item.account || '').includes(text)
  })
  return wait({
    records,
    total: records.length
  })
}

export async function getAdminStores(keyword = '') {
  const text = keyword.trim()
  const records = editableStores.filter((item) => {
    if (!text) return true
    return item.name.includes(text) || item.ownerName.includes(text) || item.contactName.includes(text)
  }).map(buildStoreSummary)
  return wait({
    records,
    total: records.length
  })
}

export async function getAdminStoreDetail(storeId: number) {
  const record = editableStores.find((item) => item.id === Number(storeId))
  if (!record) {
    throw new Error('门店不存在')
  }

  return wait(clone(record))
}

export async function saveAdminStore(payload: {
  id: number
  name: string
  contactName: string
  phone: string
  address: string
  status: string
}) {
  const id = Number(payload.id)
  const name = payload.name.trim()
  const contactName = payload.contactName.trim()
  const phone = payload.phone.trim()
  const address = payload.address.trim()
  const status = payload.status.trim()

  if (!id || !name || !contactName || !phone || !address || !status) {
    throw new Error('门店名称、联系人、电话、地址和状态不能为空')
  }

  const existing = editableStores.find((item) => item.id === id)
  if (!existing) {
    throw new Error('门店不存在')
  }

  editableStores = editableStores.map((item) =>
    item.id === id
      ? { ...item, name, contactName, phone, address, status }
      : item
  )

  editableVisits = editableVisits.map((item) =>
    item.storeId === id ? { ...item, storeName: name } : item
  )

  const store = editableStores.find((item) => item.id === id)
  return wait({
    store: buildStoreSummary(store)
  })
}

export async function transferAdminStores(params: {
  storeIds: number[]
  fromUserId: number
  targetUserId: number
  reason: string
  operatedBy?: string
}) {
  const sourceUser = editableEmployees.find((item) => item.id === Number(params.fromUserId))
  const targetUser = editableEmployees.find((item) => item.id === Number(params.targetUserId))

  if (!params.storeIds.length) {
    throw new Error('请至少选择一个门店')
  }

  if (!sourceUser || !targetUser) {
    throw new Error('请选择有效员工')
  }

  if (sourceUser.id === targetUser.id) {
    throw new Error('原员工和目标员工不能相同')
  }

  const selectedStores = editableStores.filter((item) => params.storeIds.includes(item.id))
  const invalidStore = selectedStores.find((item) => item.ownerId !== sourceUser.id)
  if (invalidStore) {
    throw new Error(`门店“${invalidStore.name}”当前不属于所选原员工`)
  }

  const transferredAt = new Date().toISOString().slice(0, 16).replace('T', ' ')
  editableStores = editableStores.map((item) => {
    if (!params.storeIds.includes(item.id)) return item
    return {
      ...item,
      ownerId: targetUser.id,
      ownerName: targetUser.name,
      ownerPhone: targetUser.phone,
      ownerRegion: targetUser.region,
      transferLogs: [
        {
          id: Date.now() + item.id,
          fromUserId: sourceUser.id,
          fromUserName: sourceUser.name,
          targetUserId: targetUser.id,
          targetUserName: targetUser.name,
          operatedBy: params.operatedBy || '系统管理员',
          transferredAt,
          reason: params.reason?.trim() || '后台手动移交'
        },
        ...(item.transferLogs || [])
      ]
    }
  })

  recomputeEmployeeStoreCounts()

  return wait({
    transferredCount: params.storeIds.length,
    stores: editableStores.filter((item) => params.storeIds.includes(item.id)).map(buildStoreSummary),
    fromUser: { id: sourceUser.id, name: sourceUser.name },
    targetUser: { id: targetUser.id, name: targetUser.name }
  })
}

export async function updateAdminStoreStatus(payload: {
  id: number
  status: string
  reason?: string
  operatedBy?: string
}) {
  const id = Number(payload.id)
  const status = payload.status.trim()
  const existing = editableStores.find((item) => item.id === id)

  if (!existing) {
    throw new Error('门店不存在')
  }
  if (!['正常跟进', '已停用'].includes(status)) {
    throw new Error('门店状态不支持该操作')
  }

  editableStores = editableStores.map((item) =>
    item.id === id ? { ...item, status } : item
  )

  const store = editableStores.find((item) => item.id === id)
  return wait({
    store: buildStoreSummary(store),
    changed: existing.status !== status
  })
}

export async function getAdminVisits(keyword = '') {
  const text = keyword.trim()
  const records = editableVisits.filter((item) => {
    if (!text) return true
    return item.employeeName.includes(text) || item.storeName.includes(text) || item.remark.includes(text)
  })
  return wait({
    records,
    total: records.length
  })
}

export async function getAdminVisitDetail(visitId: number) {
  const record = editableVisits.find((item) => item.id === Number(visitId))
  if (!record) {
    throw new Error('巡店记录不存在')
  }

  return wait(clone(record))
}

export async function getAdminOperationLogs(keyword = '') {
  const logs = editableStores.flatMap((store) =>
    (store.transferLogs || []).map((item: any) => ({
      id: `transfer-${item.id}`,
      type: '门店移交',
      action: '移交门店',
      module: '门店管理',
      operator: item.operatedBy || '系统管理员',
      target: store.name,
      detail: `${item.fromUserName || '原员工'} -> ${item.targetUserName || '目标员工'}${item.reason ? `；${item.reason}` : ''}`,
      operatedAt: item.transferredAt || ''
    }))
  )
  const text = keyword.trim()
  const records = logs
    .filter((item) => {
      if (!text) return true
      return [item.type, item.action, item.module, item.operator, item.target, item.detail, item.operatedAt]
        .some((value) => String(value || '').includes(text))
    })
    .sort((left, right) => String(right.operatedAt).localeCompare(String(left.operatedAt)))

  return wait({
    records,
    total: records.length
  })
}

export async function saveAdminUser(payload: {
  id?: number
  account: string
  password?: string
  name: string
  phone: string
  region: string
  role: string
  status: string
}) {
  const name = payload.name.trim()
  const phone = payload.phone.trim()
  const region = payload.region.trim()
  const role = payload.role.trim()
  const status = payload.status.trim()
  const account = payload.account.trim()
  const password = String(payload.password || '').trim()
  const existing = payload.id ? editableEmployees.find((item) => item.id === payload.id) : null

  if (!name || !phone || !region || !role || !status) {
    throw new Error('姓名、手机号、区域、角色和状态不能为空')
  }
  if (!account) {
    throw new Error('账号不能为空')
  }
  if ((!existing || password) && password.length < 6) {
    throw new Error('密码长度不能少于 6 位')
  }

  const duplicate = editableEmployees.find((item) => item.phone === phone && item.id !== Number(payload.id || 0))
  if (duplicate) {
    throw new Error('手机号已存在，请更换后重试')
  }
  const duplicateAccount = editableEmployees.find((item) => String(item.account || '').trim() === account && item.id !== Number(payload.id || 0))
  if (duplicateAccount) {
    throw new Error('账号已存在，请更换后重试')
  }

  if (payload.id) {
    editableEmployees = editableEmployees.map((item) =>
      item.id === payload.id
        ? { ...item, account, password: password || item.password, name, phone, region, role, status }
        : item
    )

    editableStores = editableStores.map((item) =>
      item.ownerId === payload.id
        ? { ...item, ownerName: name, ownerPhone: phone, ownerRegion: region }
        : item
    )

    editableVisits = editableVisits.map((item) =>
      item.employeeId === payload.id
        ? { ...item, employeeName: name }
        : item
    )

    const user = editableEmployees.find((item) => item.id === payload.id)
    return wait({
      user,
      created: false
    })
  }

  const nextId = editableEmployees.reduce((max, item) => Math.max(max, item.id), 0) + 1
  const user = {
    id: nextId,
    account,
    password,
    name,
    phone,
    region,
    role,
    status,
    storeCount: 0,
    visitCount: 0
  }
  editableEmployees = [user, ...editableEmployees]
  return wait({
    user,
    created: true
  })
}

export async function getAdminSettings() {
  return wait(editableSettings)
}

export async function updateAdminSettings(settings: typeof systemSettings) {
  editableSettings = clone(settings)
  return wait({
    updatedCount: editableSettings.length,
    settings: editableSettings
  })
}
