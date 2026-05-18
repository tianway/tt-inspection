const stores = [
  {
    id: 1,
    name: '东城精品店',
    ownerId: 1,
    ownerName: '张强',
    address: '广州市天河区体育西路 108 号',
    latitude: 23.132441,
    longitude: 113.324862,
    contactName: '李老板',
    contactPhone: '13800138000',
    openedAt: '2026-04-01 09:20',
    lastVisitAt: '2026-04-21 16:30',
    patrolDays: 1,
    statusText: '正常跟进',
    firstPhotoLabel: '门头首照',
    firstPhotoDesc: '开店首日上传 3 张门头与陈列照片，当前展示首张缩略信息。',
    transferLogs: [
      {
        id: 1,
        fromUserId: 3,
        fromUserName: '周涛',
        targetUserId: 1,
        targetUserName: '张强',
        operatedBy: '系统管理员',
        transferredAt: '2026-04-02 10:00',
        reason: '按区域重新划分'
      }
    ],
    visitRecords: [
      {
        id: 1011,
        visitAt: '2026-04-21 16:30',
        remark: '补货 12 包，门头陈列完整，老板反馈销量稳定。',
        photoCount: 3
      },
      {
        id: 1010,
        visitAt: '2026-04-17 11:15',
        remark: '陈列区略乱，已现场整理并提醒补货。',
        photoCount: 2
      }
    ]
  },
  {
    id: 2,
    name: '白云批发部',
    ownerId: 2,
    ownerName: '刘敏',
    address: '广州市白云区机场路 58 号',
    latitude: 23.173812,
    longitude: 113.288451,
    contactName: '周姐',
    contactPhone: '13900139000',
    openedAt: '2026-03-25 10:10',
    lastVisitAt: '2026-04-18 10:20',
    patrolDays: 4,
    statusText: '需要复巡',
    firstPhotoLabel: '店内陈列照',
    firstPhotoDesc: '首店照片主要记录门头、货架和收银台区域。',
    transferLogs: [],
    visitRecords: [
      {
        id: 1021,
        visitAt: '2026-04-18 10:20',
        remark: '库存较低，建议 2 天内补一轮货。',
        photoCount: 4
      },
      {
        id: 1020,
        visitAt: '2026-04-10 14:05',
        remark: '老板要求追加促销物料，已记录。',
        photoCount: 2
      }
    ]
  },
  {
    id: 3,
    name: '番禺连锁点',
    ownerId: 1,
    ownerName: '张强',
    address: '广州市番禺区市桥街 66 号',
    latitude: 22.938653,
    longitude: 113.377119,
    contactName: '陈总',
    contactPhone: '13700137000',
    openedAt: '2026-03-16 15:40',
    lastVisitAt: '2026-04-14 09:10',
    patrolDays: 8,
    statusText: '超 7 天未巡',
    firstPhotoLabel: '开店首照',
    firstPhotoDesc: '该店历史巡店较少，首照可用于核对门头和原始位置。',
    transferLogs: [],
    visitRecords: [
      {
        id: 1031,
        visitAt: '2026-04-14 09:10',
        remark: '店内客流一般，建议做一次重点回访。',
        photoCount: 2
      },
      {
        id: 1030,
        visitAt: '2026-04-03 17:50',
        remark: '首次复巡，货架位置已重新调整。',
        photoCount: 3
      }
    ]
  }
]

const users = [
  {
    id: 1,
    account: 'zhangqiang',
    password: '123456',
    name: '张强',
    phone: '13800138000',
    region: '广州天河',
    roleCode: 'EMPLOYEE',
    role: '普通员工',
    status: '启用',
    storeCount: 3,
    visitCount: 28
  },
  {
    id: 2,
    account: 'liumin',
    password: '123456',
    name: '刘敏',
    phone: '13900139000',
    region: '广州白云',
    roleCode: 'EMPLOYEE',
    role: '普通员工',
    status: '启用',
    storeCount: 5,
    visitCount: 31
  },
  {
    id: 3,
    account: 'admin_demo',
    password: '123456',
    name: '周涛',
    phone: '13700137000',
    region: '广州番禺',
    roleCode: 'AGENT_ADMIN',
    role: '代理管理员',
    status: '启用',
    storeCount: 12,
    visitCount: 76
  }
]

const visitRecords = [
  {
    id: 1011,
    visitedAt: '2026-04-21 16:30',
    employeeId: 1,
    storeId: 1,
    employeeName: '张强',
    storeName: '东城精品店',
    photoCount: 3,
    remark: '补货 12 包，门头陈列完整，老板反馈销量稳定。',
    photos: [
      { id: '1011-1', title: '门头照', note: '门头整洁，招牌清晰。', tone: '#d8b178' },
      { id: '1011-2', title: '货架照', note: '主推区陈列完整。', tone: '#b98a54' },
      { id: '1011-3', title: '收银台照', note: '临期产品已清理。', tone: '#8b5e34' }
    ]
  },
  {
    id: 1021,
    visitedAt: '2026-04-18 10:20',
    employeeId: 2,
    storeId: 2,
    employeeName: '刘敏',
    storeName: '白云批发部',
    photoCount: 4,
    remark: '库存较低，建议 2 天内补一轮货。',
    photos: [
      { id: '1021-1', title: '门头照', note: '门头正常。', tone: '#d2a06a' },
      { id: '1021-2', title: '主货架', note: '库存偏低。', tone: '#c77a44' },
      { id: '1021-3', title: '堆头区', note: '促销位需要补货。', tone: '#9f643e' },
      { id: '1021-4', title: '收银台', note: '陈列可继续优化。', tone: '#7c4d2c' }
    ]
  },
  {
    id: 1031,
    visitedAt: '2026-04-14 09:10',
    employeeId: 1,
    storeId: 3,
    employeeName: '张强',
    storeName: '番禺连锁点',
    photoCount: 2,
    remark: '店内客流一般，建议做一次重点回访。',
    photos: [
      { id: '1031-1', title: '门头照', note: '门头正常，但人流一般。', tone: '#c9a16c' },
      { id: '1031-2', title: '货架照', note: '货架位置已调整。', tone: '#8e6941' }
    ]
  }
]

let systemConfigs = [
  {
    key: '开店最少照片数',
    value: '1 张',
    desc: '控制开店提交流程里至少要上传几张首照。'
  },
  {
    key: '重复门店半径',
    value: '50 米',
    desc: '用来拦截同名且位置过近的重复门店。'
  },
  {
    key: '地图默认中心点',
    value: '广州天河',
    desc: '用于首次打开地图时的默认视角。'
  },
  {
    key: '地图默认缩放级别',
    value: '11',
    desc: '控制地图初始展示范围。'
  }
]

function getStoreById(storeId) {
  return stores.find((item) => item.id === Number(storeId)) || null
}

function getUserById(userId) {
  return users.find((item) => item.id === Number(userId)) || null
}

function listAdminUsers(keyword = '') {
  const text = String(keyword || '').trim()
  return users.filter((item) => {
    if (!text) return true
    return item.name.includes(text) || item.phone.includes(text) || item.region.includes(text) || String(item.account || '').includes(text)
  }).map((item) => ({ ...item }))
}

function resolveRoleCode(roleText = '') {
  return roleText === '代理管理员' ? 'AGENT_ADMIN' : 'EMPLOYEE'
}

function validatePassword(password = '', { required = true } = {}) {
  const value = String(password || '').trim()
  if (!value) return required ? '密码不能为空' : ''
  if (value.length < 6) return '密码长度不能少于 6 位'
  return ''
}

function saveAdminUser(payload = {}) {
  const id = payload.id ? Number(payload.id) : null
  const name = String(payload.name || '').trim()
  const phone = String(payload.phone || '').trim()
  const region = String(payload.region || '').trim()
  const role = String(payload.role || '').trim()
  const status = String(payload.status || '启用').trim()
  const account = String(payload.account || '').trim()
  const rawPassword = String(payload.password || '').trim()
  const existing = id ? getUserById(id) : null

  if (!name || !phone || !region || !role) {
    return { error: '姓名、手机号、区域和角色不能为空' }
  }
  if (!account) {
    return { error: '账号不能为空' }
  }
  const passwordError = validatePassword(rawPassword, { required: !existing })
  if (passwordError) {
    return { error: passwordError }
  }

  const duplicate = users.find((item) => item.phone === phone && item.id !== id)
  if (duplicate) {
    return { error: '手机号已存在，请更换后重试' }
  }
  const duplicateAccount = users.find((item) => String(item.account || '').trim() === account && item.id !== id)
  if (duplicateAccount) {
    return { error: '账号已存在，请更换后重试' }
  }

  if (id) {
    if (!existing) {
      return { error: '员工不存在' }
    }

    existing.account = account
    if (rawPassword) existing.password = rawPassword
    existing.name = name
    existing.phone = phone
    existing.region = region
    existing.role = role
    existing.roleCode = resolveRoleCode(role)
    existing.status = status

    stores.forEach((store) => {
      if (store.ownerId === existing.id) {
        store.ownerName = existing.name
      }
    })

    visitRecords.forEach((record) => {
      if (record.employeeId === existing.id) {
        record.employeeName = existing.name
      }
    })

    return { user: { ...existing }, created: false }
  }

  const nextId = users.reduce((max, item) => Math.max(max, item.id), 0) + 1
  const newUser = {
    id: nextId,
    account,
    password: rawPassword,
    name,
    phone,
    region,
    roleCode: resolveRoleCode(role),
    role,
    status,
    storeCount: 0,
    visitCount: 0
  }
  users.push(newUser)
  return { user: { ...newUser }, created: true }
}

function registerMini(payload = {}) {
  const name = String(payload.name || '').trim()
  const phone = String(payload.phone || '').trim()
  const region = String(payload.region || '').trim()
  const account = String(payload.account || '').trim()
  const password = String(payload.password || '').trim()

  if (!name || !phone || !region || !account || !password) {
    return { error: '姓名、手机号、区域、账号和密码不能为空' }
  }
  const passwordError = validatePassword(password)
  if (passwordError) {
    return { error: passwordError }
  }
  if (users.some((item) => String(item.account || '').trim() === account)) {
    return { error: '账号已存在，请更换后重试' }
  }
  if (users.some((item) => String(item.phone || '').trim() === phone)) {
    return { error: '手机号已存在，请更换后重试' }
  }

  const nextId = users.reduce((max, item) => Math.max(max, item.id), 0) + 1
  const newUser = {
    id: nextId,
    account,
    password,
    name,
    phone,
    region,
    roleCode: 'EMPLOYEE',
    role: '普通员工',
    status: '启用',
    storeCount: 0,
    visitCount: 0
  }
  users.push(newUser)
  return {
    user: {
      id: nextId,
      name,
      account,
      role: 'EMPLOYEE',
      roleLabel: '普通员工'
    },
    created: true
  }
}

function buildAdminStoreSummary(store) {
  return {
    id: store.id,
    name: store.name,
    ownerId: store.ownerId,
    ownerName: store.ownerName,
    contactName: store.contactName,
    phone: store.contactPhone,
    address: store.address,
    openedAt: store.openedAt,
    lastVisitAt: store.lastVisitAt,
    status: store.statusText,
    patrolDays: store.patrolDays
  }
}

function listAdminStores(keyword = '') {
  const text = String(keyword || '').trim()
  const list = stores.filter((item) => {
    if (!text) return true
    return item.name.includes(text) || item.ownerName.includes(text) || item.contactName.includes(text)
  })

  return list.map(buildAdminStoreSummary)
}

function getAdminStoreDetail(storeId) {
  const store = getStoreById(storeId)
  if (!store) return null

  const owner = getUserById(store.ownerId)
  return {
    ...buildAdminStoreSummary(store),
    ownerPhone: owner ? owner.phone : '',
    ownerRegion: owner ? owner.region : '',
    firstPhotoLabel: store.firstPhotoLabel,
    firstPhotoDesc: store.firstPhotoDesc,
    latitude: store.latitude,
    longitude: store.longitude,
    visitRecords: store.visitRecords.map((item) => ({ ...item })),
    transferLogs: (store.transferLogs || []).map((item) => ({ ...item }))
  }
}

function saveAdminStore(payload = {}) {
  const id = Number(payload.id)
  const store = getStoreById(id)
  if (!store) {
    return { error: '门店不存在' }
  }

  const name = String(payload.name || '').trim()
  const contactName = String(payload.contactName || '').trim()
  const phone = String(payload.phone || '').trim()
  const address = String(payload.address || '').trim()
  const status = String(payload.status || '').trim()

  if (!name || !contactName || !phone || !address || !status) {
    return { error: '门店名称、联系人、电话、地址和状态不能为空' }
  }

  store.name = name
  store.contactName = contactName
  store.contactPhone = phone
  store.address = address
  store.statusText = status

  visitRecords.forEach((item) => {
    if (item.storeId === id) {
      item.storeName = name
    }
  })

  return {
    store: buildAdminStoreSummary(store)
  }
}

function updateAdminStoreStatus(payload = {}) {
  const id = Number(payload.id)
  const store = getStoreById(id)
  if (!store) {
    return { error: '门店不存在' }
  }

  const status = String(payload.status || '').trim()
  if (!['正常跟进', '已停用'].includes(status)) {
    return { error: '门店状态不支持该操作' }
  }

  store.statusText = status
  return {
    store: buildAdminStoreSummary(store)
  }
}

function recomputeUserStoreCounts() {
  users.forEach((user) => {
    user.storeCount = stores.filter((store) => store.ownerId === user.id).length
  })
}

function transferStores({
  storeIds = [],
  fromUserId,
  targetUserId,
  operatedBy = '系统管理员',
  reason = ''
} = {}) {
  const normalizedStoreIds = Array.from(new Set(storeIds.map((item) => Number(item)).filter(Boolean)))
  const sourceId = Number(fromUserId)
  const targetId = Number(targetUserId)

  if (!normalizedStoreIds.length) {
    return { error: '请至少选择一个门店' }
  }

  if (!sourceId || !targetId) {
    return { error: '请选择原员工和目标员工' }
  }

  if (sourceId === targetId) {
    return { error: '原员工和目标员工不能相同' }
  }

  const sourceUser = getUserById(sourceId)
  const targetUser = getUserById(targetId)

  if (!sourceUser || !targetUser) {
    return { error: '员工信息不存在' }
  }

  const selectedStores = normalizedStoreIds.map((storeId) => getStoreById(storeId)).filter(Boolean)
  if (selectedStores.length !== normalizedStoreIds.length) {
    return { error: '存在无效门店，请刷新后重试' }
  }

  const invalidStore = selectedStores.find((store) => store.ownerId !== sourceId)
  if (invalidStore) {
    return { error: `门店“${invalidStore.name}”当前不属于所选原员工` }
  }

  const transferredAt = new Date().toISOString().slice(0, 16).replace('T', ' ')

  selectedStores.forEach((store) => {
    store.ownerId = targetId
    store.ownerName = targetUser.name
    store.transferLogs = store.transferLogs || []
    store.transferLogs.unshift({
      id: Date.now() + store.id,
      fromUserId: sourceId,
      fromUserName: sourceUser.name,
      targetUserId: targetId,
      targetUserName: targetUser.name,
      operatedBy,
      transferredAt,
      reason: String(reason || '').trim() || '后台手动移交'
    })
  })

  recomputeUserStoreCounts()

  return {
    transferredCount: selectedStores.length,
    stores: selectedStores.map(buildAdminStoreSummary),
    fromUser: { id: sourceUser.id, name: sourceUser.name },
    targetUser: { id: targetUser.id, name: targetUser.name }
  }
}

function getSystemConfigs() {
  return systemConfigs.map((item) => ({ ...item }))
}

function updateSystemConfigs(nextConfigs = []) {
  systemConfigs = nextConfigs.map((item) => ({ ...item }))
  return getSystemConfigs()
}

function getSystemSettingValue(key, fallback = '') {
  const matched = systemConfigs.find((item) => item.key === key)
  return matched ? String(matched.value || '').trim() : fallback
}

function extractNumber(text, fallback) {
  const matched = String(text || '').match(/(\d+(?:\.\d+)?)/)
  return matched ? Number(matched[1]) : fallback
}

function getRuleSettings() {
  return {
    minStorePhotoCount: extractNumber(getSystemSettingValue('开店最少照片数', '1 张'), 1),
    duplicateStoreRadiusMeters: extractNumber(getSystemSettingValue('重复门店半径', '50 米'), 50),
    mapDefaultCenter: getSystemSettingValue('地图默认中心点', '广州天河'),
    mapDefaultZoom: extractNumber(getSystemSettingValue('地图默认缩放级别', '11'), 11)
  }
}

function getVisitRecordById(visitId) {
  const record = visitRecords.find((item) => item.id === Number(visitId))
  return record ? { ...record, photos: (record.photos || []).map((item) => ({ ...item })) } : null
}

module.exports = {
  stores,
  users,
  visitRecords,
  listAdminUsers,
  saveAdminUser,
  registerMini,
  getSystemConfigs,
  updateSystemConfigs,
  getRuleSettings,
  listAdminStores,
  getAdminStoreDetail,
  saveAdminStore,
  updateAdminStoreStatus,
  transferStores,
  getVisitRecordById,
  getUserById,
  getStoreById
}
