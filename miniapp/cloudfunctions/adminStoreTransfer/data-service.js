const crypto = require('crypto')
const mockData = require('./mock-data')

const COLLECTIONS = {
  users: 'users',
  stores: 'stores',
  visits: 'visit_records',
  configs: 'system_configs',
  transfers: 'store_transfer_logs',
  operationLogs: 'operation_logs'
}

const ADMIN_ACCOUNT = 'admin'
const DEFAULT_ADMIN_PASSWORD = '123456'
const ADMIN_PASSWORD_CONFIG_KEY = 'cleanup_admin_password'
const PASSWORD_HASH_PREFIX = 'pbkdf2_sha256'
const PASSWORD_HASH_ITERATIONS = 120000
let mockAdminPassword = DEFAULT_ADMIN_PASSWORD

let cachedCloudContext = undefined
let seedPromise = null

function clone(data) {
  return JSON.parse(JSON.stringify(data))
}

function toNumber(value, fallback = 0) {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : fallback
}

function normalizeId(value) {
  return String(value || '').trim()
}

function getCurrentUser(payload = {}) {
  return payload.currentUser || null
}

function canViewAllStores(user = {}) {
  const current = user || {}
  return current.role === 'AGENT_ADMIN' || current.role === 'SUPER_ADMIN'
}

function getUserId(user = {}) {
  const current = user || {}
  return normalizeId(current.id || current.userId || current.ownerId)
}

function getVisibleStores(stores = [], user = {}) {
  if (!user || canViewAllStores(user)) return stores
  const userId = getUserId(user)
  if (!userId) return stores
  return stores.filter((item) => normalizeId(item.ownerId) === userId)
}

function hasLocation(payload = {}) {
  return payload.latitude !== null
    && payload.latitude !== undefined
    && payload.longitude !== null
    && payload.longitude !== undefined
    && Number.isFinite(Number(payload.latitude))
    && Number.isFinite(Number(payload.longitude))
}

function getDistanceMeters(left, right) {
  const earthRadius = 6371000
  const leftLat = Number(left.latitude) * Math.PI / 180
  const rightLat = Number(right.latitude) * Math.PI / 180
  const deltaLat = (Number(right.latitude) - Number(left.latitude)) * Math.PI / 180
  const deltaLng = (Number(right.longitude) - Number(left.longitude)) * Math.PI / 180
  const halfChord = Math.sin(deltaLat / 2) ** 2
    + Math.cos(leftLat) * Math.cos(rightLat) * Math.sin(deltaLng / 2) ** 2
  return earthRadius * 2 * Math.atan2(Math.sqrt(halfChord), Math.sqrt(1 - halfChord))
}

function resolveRoleCode(roleText = '') {
  if (roleText === '代理管理员') {
    return 'AGENT_ADMIN'
  }
  if (roleText === '系统管理员') {
    return 'SUPER_ADMIN'
  }
  return 'EMPLOYEE'
}

function resolveRoleLabel(roleCode = '') {
  if (roleCode === 'AGENT_ADMIN') {
    return '代理管理员'
  }
  if (roleCode === 'SUPER_ADMIN') {
    return '系统管理员'
  }
  return '普通员工'
}

function normalizeAccount(value = '') {
  return String(value || '').trim()
}

function validatePassword(password = '', { required = true } = {}) {
  const value = String(password || '').trim()
  if (!value) {
    return required ? '密码不能为空' : ''
  }
  if (value.length < 6) {
    return '密码长度不能少于 6 位'
  }
  return ''
}

function hashPassword(password = '') {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(String(password), salt, PASSWORD_HASH_ITERATIONS, 32, 'sha256').toString('hex')
  return `${PASSWORD_HASH_PREFIX}$${PASSWORD_HASH_ITERATIONS}$${salt}$${hash}`
}

function isPasswordHash(value = '') {
  return String(value || '').startsWith(`${PASSWORD_HASH_PREFIX}$`)
}

function verifyPassword(input = '', stored = '') {
  const password = String(input || '')
  const value = String(stored || '')
  if (!isPasswordHash(value)) {
    return password === value
  }

  const parts = value.split('$')
  if (parts.length !== 4) return false
  const iterations = Number(parts[1])
  const salt = parts[2]
  const expected = parts[3]
  if (!Number.isFinite(iterations) || !salt || !expected) return false

  const actual = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256').toString('hex')
  const left = Buffer.from(actual, 'hex')
  const right = Buffer.from(expected, 'hex')
  return left.length === right.length && crypto.timingSafeEqual(left, right)
}

function parseDate(dateText) {
  if (!dateText) return null
  const normalized = String(dateText).replace(' ', 'T')
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

function formatDateTime(input = new Date()) {
  const date = input instanceof Date ? input : new Date(input)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

function computePatrolDays(lastVisitAt, openedAt) {
  const baseDate = parseDate(lastVisitAt) || parseDate(openedAt)
  if (!baseDate) return 0
  const diff = Date.now() - baseDate.getTime()
  return Math.max(0, Math.floor(diff / (24 * 60 * 60 * 1000)))
}

function resolveStoreStatus(patrolDays) {
  if (patrolDays >= 7) {
    return '超 7 天未巡'
  }
  if (patrolDays >= 3) {
    return '需要复巡'
  }
  return '正常跟进'
}

function isDisabledStore(store = {}) {
  return String(store.statusText || store.status || '').trim() === '已停用'
}

function normalizeUploadedPhotos(photos = [], prefix = '照片') {
  if (!Array.isArray(photos)) return []
  return photos.map((item, index) => {
    if (typeof item === 'string') {
      return {
        id: `${Date.now()}-${index + 1}`,
        title: item || `${prefix}${index + 1}`,
        url: item,
        fileID: '',
        cloudPath: '',
        size: 0,
        uploadedAt: formatDateTime()
      }
    }

    const url = item.url || item.fileID || item.tempFilePath || ''
    return {
      id: item.id || `${Date.now()}-${index + 1}`,
      title: item.label || item.title || `${prefix}${index + 1}`,
      url,
      fileID: item.fileID || '',
      cloudPath: item.cloudPath || '',
      size: toNumber(item.size, 0),
      uploadedAt: item.uploadedAt ? formatDateTime(item.uploadedAt) : formatDateTime()
    }
  })
}

function isDirectImageUrl(url = '') {
  const value = String(url || '').trim()
  return value.startsWith('http://')
    || value.startsWith('https://')
    || value.startsWith('data:')
    || value.startsWith('blob:')
}

function getPhotoFileId(photo = {}) {
  const fileID = String(photo.fileID || '').trim()
  const url = String(photo.url || '').trim()
  if (fileID) return fileID
  return url.startsWith('cloud://') ? url : ''
}

async function resolvePhotoPreviewUrls(photos = []) {
  const normalized = Array.isArray(photos) ? photos.map((item) => ({ ...item })) : []
  if (!normalized.length) return normalized

  const context = getCloudContext()
  const cloud = context && context.cloud
  const getTempFileURL = cloud && cloud.getTempFileURL
  const fileIds = [...new Set(normalized.map(getPhotoFileId).filter(Boolean))]

  if (!fileIds.length || typeof getTempFileURL !== 'function') {
    return normalized.map((item) => ({
      ...item,
      previewUrl: isDirectImageUrl(item.url) ? item.url : ''
    }))
  }

  try {
    const result = await getTempFileURL.call(cloud, { fileList: fileIds })
    const rows = Array.isArray(result.fileList) ? result.fileList : []
    const urlByFileId = new Map(rows.map((item) => [
      item.fileID || item.fileId || item.cloudPath,
      item.tempFileURL || item.download_url || item.url || ''
    ]))

    return normalized.map((item) => {
      const fileId = getPhotoFileId(item)
      const tempUrl = fileId ? String(urlByFileId.get(fileId) || '') : ''
      return {
        ...item,
        previewUrl: tempUrl || (isDirectImageUrl(item.url) ? item.url : '')
      }
    })
  } catch (error) {
    return normalized.map((item) => ({
      ...item,
      previewUrl: isDirectImageUrl(item.url) ? item.url : ''
    }))
  }
}

function getCloudContext() {
  if (cachedCloudContext !== undefined) {
    return cachedCloudContext
  }

  const env = process.env.TCB_ENV || process.env.WX_CLOUD_ENV || process.env.SCF_NAMESPACE || ''
  if (!env) {
    cachedCloudContext = null
    return cachedCloudContext
  }

  try {
    const cloudbase = require('@cloudbase/node-sdk')
    const app = cloudbase.init({ env })
    cachedCloudContext = {
      sdk: 'cloudbase-node',
      cloud: app,
      db: app.database()
    }
    return cachedCloudContext
  } catch (error) {
    // Fall back to wx-server-sdk for existing cloud function deployments.
  }

  try {
    const cloud = require('wx-server-sdk')

    cloud.init({
      env: cloud.DYNAMIC_CURRENT_ENV
    })

    cachedCloudContext = {
      sdk: 'wx-server',
      cloud,
      db: cloud.database()
    }
    return cachedCloudContext
  } catch (error) {
    cachedCloudContext = null
    return cachedCloudContext
  }
}

function isCollectionNotFoundError(error) {
  const message = error && (error.message || error.errMsg || JSON.stringify(error))
  return String(message || '').includes('DATABASE_COLLECTION_NOT_EXIST')
    || String(message || '').includes('collection not exists')
    || String(message || '').includes('Db or Table not exist')
}

function isCollectionAlreadyExistsError(error) {
  const message = error && (error.message || error.errMsg || JSON.stringify(error))
  return String(message || '').includes('DATABASE_COLLECTION_ALREADY_EXIST')
    || String(message || '').includes('collection already exists')
    || String(message || '').includes('already exist')
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

async function ensureCollectionExists(collectionName) {
  const context = getCloudContext()
  if (!context || !context.db.createCollection) return

  try {
    await context.db.createCollection(collectionName)
  } catch (error) {
    if (!isCollectionAlreadyExistsError(error)) {
      throw error
    }
  }
}

async function addCollectionDoc(collectionName, data) {
  const context = getCloudContext()
  if (!context) return null

  await ensureCollectionExists(collectionName)

  let lastError = null
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const payload = context.sdk === 'cloudbase-node' ? data : { data }
      const result = await context.db.collection(collectionName).add(payload)
      return result._id || result.id
    } catch (error) {
      lastError = error
      if (!isCollectionNotFoundError(error) || attempt === 3) {
        throw error
      }
      await wait(200 * (attempt + 1))
      await ensureCollectionExists(collectionName)
    }
  }

  throw lastError
}

async function getAllDocs(collectionName) {
  const context = getCloudContext()
  if (!context) return []

  const records = []
  let offset = 0

  while (true) {
    let result
    try {
      result = await context.db.collection(collectionName).skip(offset).limit(100).get()
    } catch (error) {
      if (isCollectionNotFoundError(error)) return []
      throw error
    }
    const current = Array.isArray(result.data) ? result.data : []
    records.push(...current)
    if (current.length < 100) {
      break
    }
    offset += current.length
  }

  return records
}

function buildSeedUsers() {
  return mockData.users.map((item) => ({
    legacyId: item.id,
    account: item.account,
    password: item.password,
    name: item.name,
    phone: item.phone,
    region: item.region,
    role: item.role,
    roleCode: item.roleCode || resolveRoleCode(item.role),
    status: item.status
  }))
}

function buildSeedStores() {
  return mockData.stores.map((item) => ({
    legacyId: item.id,
    name: item.name,
    ownerUserId: item.ownerId,
    ownerName: item.ownerName,
    addressText: item.address,
    latitude: item.latitude,
    longitude: item.longitude,
    contactName: item.contactName,
    contactPhone: item.contactPhone,
    openedAt: item.openedAt,
    lastVisitAt: item.lastVisitAt,
    firstPhotoLabel: item.firstPhotoLabel,
    firstPhotoDesc: item.firstPhotoDesc,
    firstPhotos: item.firstPhotos || []
  }))
}

function buildSeedVisits() {
  return mockData.visitRecords.map((item) => ({
    legacyId: item.id,
    storeId: item.storeId,
    userId: item.employeeId,
    employeeName: item.employeeName,
    storeName: item.storeName,
    remark: item.remark,
      visitorId: item.visitorId || item.employeeId,
      visitorName: item.visitorName || item.employeeName || '',
      visitorAccount: item.visitorAccount || '',
    photoCount: item.photoCount,
    photos: item.photos || [],
    visitAt: item.visitedAt
  }))
}

function buildSeedConfigs() {
  return mockData.getSystemConfigs().map((item) => ({
    configKey: item.key,
    configValue: item.value,
    desc: item.desc,
    updatedAt: formatDateTime()
  }))
}

function buildSeedTransfers() {
  const rows = []
  mockData.stores.forEach((store) => {
    ;(store.transferLogs || []).forEach((log) => {
      rows.push({
        legacyId: log.id,
        storeId: store.id,
        fromUserId: log.fromUserId,
        fromUserName: log.fromUserName,
        targetUserId: log.targetUserId,
        targetUserName: log.targetUserName,
        operatedBy: log.operatedBy,
        transferredAt: log.transferredAt,
        reason: log.reason
      })
    })
  })
  return rows
}

async function seedCollection(collectionName, records) {
  const context = getCloudContext()
  if (!context || !records.length) return

  await ensureCollectionExists(collectionName)

  for (const record of records) {
    await addCollectionDoc(collectionName, record)
  }
}

async function ensureCloudSeeded() {
  const context = getCloudContext()
  if (!context) return false

  if (!seedPromise) {
    seedPromise = (async () => {
      const [users, stores, visits, configs, transfers] = await Promise.all([
        getAllDocs(COLLECTIONS.users),
        getAllDocs(COLLECTIONS.stores),
        getAllDocs(COLLECTIONS.visits),
        getAllDocs(COLLECTIONS.configs),
        getAllDocs(COLLECTIONS.transfers)
      ])

      if (!users.length) {
        await seedCollection(COLLECTIONS.users, buildSeedUsers())
      }
      if (!stores.length) {
        await seedCollection(COLLECTIONS.stores, buildSeedStores())
      }
      if (!visits.length) {
        await seedCollection(COLLECTIONS.visits, buildSeedVisits())
      }
      if (!configs.length) {
        await seedCollection(COLLECTIONS.configs, buildSeedConfigs())
      }
      if (!transfers.length) {
        await seedCollection(COLLECTIONS.transfers, buildSeedTransfers())
      }
    })().catch((error) => {
      seedPromise = null
      throw error
    })
  }

  await seedPromise
  return true
}

function getRuleSettingsFromConfigs(configs = []) {
  const read = (key, fallback) => {
    const matched = configs.find((item) => item.key === key)
    return matched ? String(matched.value || '').trim() : fallback
  }
  const readNumber = (key, fallback) => {
    const matched = read(key, String(fallback))
    const numeric = String(matched).match(/(\d+(?:\.\d+)?)/)
    return numeric ? Number(numeric[1]) : fallback
  }

  return {
    minStorePhotoCount: readNumber('开店最少照片数', 1),
    duplicateStoreRadiusMeters: readNumber('重复门店半径', 50),
    mapDefaultCenter: read('地图默认中心点', '广州天河'),
    mapDefaultZoom: readNumber('地图默认缩放级别', 11)
  }
}

async function loadCloudUsers() {
  await ensureCloudSeeded()
  const rows = await getAllDocs(COLLECTIONS.users)
  return rows.map((item) => ({
    id: item.legacyId || item._id,
    docId: item._id,
    account: item.account || '',
    password: item.password || '123456',
    name: item.name,
    phone: item.phone,
    region: item.region,
    role: item.role || resolveRoleLabel(item.roleCode),
    roleCode: item.roleCode || resolveRoleCode(item.role),
    status: item.status || '启用'
  }))
}

async function loadCloudConfigs() {
  await ensureCloudSeeded()
  const rows = await getAllDocs(COLLECTIONS.configs)
  return rows.map((item) => ({
    id: item._id,
    key: item.configKey,
    value: item.configValue,
    desc: item.desc || ''
  }))
}

async function loadCloudStores() {
  await ensureCloudSeeded()
  const rows = await getAllDocs(COLLECTIONS.stores)
  return rows.map((item) => {
    const patrolDays = computePatrolDays(item.lastVisitAt, item.openedAt)
    return {
      id: item.legacyId || item._id,
      docId: item._id,
      name: item.name,
      ownerId: item.ownerUserId,
      ownerName: item.ownerName || '',
      ownerAccount: item.ownerAccount || '',
      address: item.addressText || item.address || '',
      latitude: item.latitude || 0,
      longitude: item.longitude || 0,
      contactName: item.contactName || '',
      contactPhone: item.contactPhone || '',
      openedAt: item.openedAt || '',
      lastVisitAt: item.lastVisitAt || '',
      patrolDays,
      statusText: item.statusText || resolveStoreStatus(patrolDays),
      firstPhotoLabel: item.firstPhotoLabel || '开店首照',
      firstPhotoDesc: item.firstPhotoDesc || '当前为演示阶段门店首照说明，后续接入真实云存储图片。',
      firstPhotos: Array.isArray(item.firstPhotos) ? clone(item.firstPhotos) : [],
      locationText: item.locationText || '',
      createdById: item.createdById || item.ownerUserId,
      createdByName: item.createdByName || item.ownerName || '',
      createdByAccount: item.createdByAccount || item.ownerAccount || ''
    }
  })
}

async function loadCloudVisits() {
  await ensureCloudSeeded()
  const rows = await getAllDocs(COLLECTIONS.visits)
  return rows.map((item) => ({
    id: item.legacyId || item._id,
    docId: item._id,
    visitedAt: item.visitAt,
    visitAt: item.visitAt,
    employeeId: item.userId,
    storeId: item.storeId,
    employeeName: item.employeeName || '',
    visitorId: item.visitorId || item.userId,
    visitorName: item.visitorName || item.employeeName || '',
    visitorAccount: item.visitorAccount || '',
    storeName: item.storeName || '',
    photoCount: toNumber(item.photoCount, 0),
    remark: item.remark || '',
    photos: Array.isArray(item.photos) ? clone(item.photos) : [],
    latitude: toNumber(item.latitude, 0),
    longitude: toNumber(item.longitude, 0),
    accuracy: toNumber(item.accuracy, 0),
    locationText: item.locationText || ''
  }))
}

async function loadCloudTransfers() {
  await ensureCloudSeeded()
  const rows = await getAllDocs(COLLECTIONS.transfers)
  return rows.map((item) => ({
    id: item.legacyId || item._id,
    docId: item._id,
    storeId: item.storeId,
    fromUserId: item.fromUserId,
    fromUserName: item.fromUserName,
    targetUserId: item.targetUserId,
    targetUserName: item.targetUserName,
    operatedBy: item.operatedBy,
    transferredAt: item.transferredAt,
    reason: item.reason
  }))
}

async function loadCloudOperationLogs() {
  await ensureCloudSeeded()
  const rows = await getAllDocs(COLLECTIONS.operationLogs)
  return rows.map((item) => ({
    id: item.legacyId || item._id,
    docId: item._id,
    type: item.type || item.actionType || '系统操作',
    action: item.action || item.title || '',
    module: item.module || item.bizType || '',
    operator: item.operator || item.operatedBy || item.operatorName || '',
    target: item.target || item.targetName || item.storeName || '',
    detail: item.detail || item.description || item.reason || '',
    operatedAt: item.operatedAt || item.createdAt || item.updatedAt || ''
  }))
}

function buildAdminStoreSummary(store) {
  return {
    id: store.id,
    ownerId: store.ownerId,
    name: store.name,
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

async function loadDataState() {
  const context = getCloudContext()
  if (!context) {
    return {
      source: 'mock',
      users: clone(mockData.users),
      stores: clone(mockData.stores),
      visits: clone(mockData.visitRecords),
      configs: mockData.getSystemConfigs(),
      transfers: clone(
        mockData.stores.flatMap((store) =>
          (store.transferLogs || []).map((item) => ({
            ...item,
            storeId: store.id
          }))
        )
      ),
      operationLogs: []
    }
  }

  const [users, stores, visits, configs, transfers, operationLogs] = await Promise.all([
    loadCloudUsers(),
    loadCloudStores(),
    loadCloudVisits(),
    loadCloudConfigs(),
    loadCloudTransfers(),
    loadCloudOperationLogs()
  ])

  return {
    source: 'cloud',
    users,
    stores,
    visits,
    configs,
    transfers,
    operationLogs
  }
}

async function updateCloudDoc(collectionName, docId, data) {
  const context = getCloudContext()
  if (!context) return
  const payload = context.sdk === 'cloudbase-node' ? data : { data }
  await context.db.collection(collectionName).doc(docId).update(payload)
}

async function addCloudDoc(collectionName, data) {
  return addCollectionDoc(collectionName, data)
}

async function addOperationLog(entry = {}) {
  const state = await loadDataState()
  if (state.source === 'mock') return

  await addCloudDoc(COLLECTIONS.operationLogs, {
    legacyId: Date.now(),
    type: entry.type || '系统操作',
    action: entry.action || '',
    module: entry.module || '',
    operator: entry.operator || '系统管理员',
    target: entry.target || '',
    detail: entry.detail || '',
    operatedAt: entry.operatedAt || formatDateTime()
  })
}

async function getAdminPassword() {
  const state = await loadDataState()
  if (state.source === 'mock') {
    return mockAdminPassword
  }

  const matched = state.configs.find((item) => item.key === ADMIN_PASSWORD_CONFIG_KEY)
  return matched ? String(matched.value || DEFAULT_ADMIN_PASSWORD) : DEFAULT_ADMIN_PASSWORD
}

async function loginAdmin({ account, password } = {}) {
  const normalizedAccount = normalizeAccount(account)
  const normalizedPassword = String(password || '').trim()

  if (!normalizedAccount || !normalizedPassword) {
    return { error: '请输入账号和密码' }
  }

  const adminPassword = await getAdminPassword()
  if (normalizedAccount !== ADMIN_ACCOUNT || !verifyPassword(normalizedPassword, adminPassword)) {
    return { error: '账号或密码不正确' }
  }

  if (!isPasswordHash(adminPassword)) {
    const state = await loadDataState()
    if (state.source === 'cloud') {
      const existing = await getAllDocs(COLLECTIONS.configs)
      const matched = existing.find((item) => item.configKey === ADMIN_PASSWORD_CONFIG_KEY)
      if (matched) {
        await updateCloudDoc(COLLECTIONS.configs, matched._id, {
          configValue: hashPassword(normalizedPassword),
          desc: '后台系统管理员密码',
          updatedAt: formatDateTime()
        })
      }
    }
  }

  return {
    token: `admin-${Date.now()}`,
    user: {
      id: 9001,
      account: ADMIN_ACCOUNT,
      name: '系统管理员',
      role: '后台系统管理员'
    }
  }
}

async function updateAdminPassword({ account, oldPassword, newPassword, confirmPassword } = {}) {
  const normalizedAccount = normalizeAccount(account || ADMIN_ACCOUNT)
  const currentPassword = String(oldPassword || '').trim()
  const nextPassword = String(newPassword || '').trim()
  const confirmedPassword = String(confirmPassword || '').trim()

  if (normalizedAccount !== ADMIN_ACCOUNT) {
    return { error: '只能修改当前后台系统管理员账号密码' }
  }
  if (!currentPassword) {
    return { error: '请输入原密码' }
  }
  const passwordError = validatePassword(nextPassword)
  if (passwordError) {
    return { error: passwordError }
  }
  if (nextPassword !== confirmedPassword) {
    return { error: '两次输入的新密码不一致' }
  }

  const adminPassword = await getAdminPassword()
  if (!verifyPassword(currentPassword, adminPassword)) {
    return { error: '原密码不正确' }
  }

  const state = await loadDataState()
  if (state.source === 'mock') {
    mockAdminPassword = nextPassword
    return { changed: true }
  }

  const existing = await getAllDocs(COLLECTIONS.configs)
  const matched = existing.find((item) => item.configKey === ADMIN_PASSWORD_CONFIG_KEY)
  if (matched) {
    await updateCloudDoc(COLLECTIONS.configs, matched._id, {
      configValue: hashPassword(nextPassword),
      desc: '后台系统管理员密码',
      updatedAt: formatDateTime()
    })
  } else {
    await addCloudDoc(COLLECTIONS.configs, {
      configKey: ADMIN_PASSWORD_CONFIG_KEY,
      configValue: hashPassword(nextPassword),
      desc: '后台系统管理员密码',
      updatedAt: formatDateTime()
    })
  }

  await addOperationLog({
    type: '账号安全',
    action: '修改后台系统管理员密码',
    module: '系统设置',
    operator: '系统管理员',
    target: ADMIN_ACCOUNT,
    detail: '后台系统管理员密码已更新'
  })

  return { changed: true }
}

async function loginMini({ account, password, role }) {
  const state = await loadDataState()
  const normalizedAccount = String(account || '').trim()
  const normalizedPassword = String(password || '').trim()
  const matched = state.users.find((item) => item.account === normalizedAccount && verifyPassword(normalizedPassword, item.password))

  if (!matched) {
    return { error: '账号或密码不正确' }
  }

  if (state.source === 'cloud' && matched.docId && !isPasswordHash(matched.password)) {
    await updateCloudDoc(COLLECTIONS.users, matched.docId, {
      password: hashPassword(normalizedPassword)
    })
  }

  if (['禁用', '停用'].includes(String(matched.status || '').trim())) {
    return { error: '当前账号已被禁用' }
  }

  if (role && matched.roleCode !== role) {
    return { error: '当前账号和所选角色不匹配' }
  }

  return {
    token: `mini-${matched.id}-${Date.now()}`,
    user: {
      id: matched.id,
      name: matched.name,
      account: matched.account,
      role: matched.roleCode,
      roleLabel: matched.role
    }
  }
}

async function registerMini(payload = {}) {
  const state = await loadDataState()
  const name = String(payload.name || '').trim()
  const phone = String(payload.phone || '').trim()
  const region = String(payload.region || '').trim()
  const account = normalizeAccount(payload.account)
  const password = String(payload.password || '').trim()
  const confirmPassword = String(payload.confirmPassword || payload.password || '').trim()

  if (!name || !phone || !region || !account || !password) {
    return { error: '姓名、手机号、区域、账号和密码不能为空' }
  }

  const passwordError = validatePassword(password)
  if (passwordError) {
    return { error: passwordError }
  }

  if (password !== confirmPassword) {
    return { error: '两次输入的密码不一致' }
  }

  const duplicateAccount = state.users.find((item) => normalizeAccount(item.account) === account)
  if (duplicateAccount) {
    return { error: '账号已存在，请更换后重试' }
  }

  const duplicatePhone = state.users.find((item) => String(item.phone || '').trim() === phone)
  if (duplicatePhone) {
    return { error: '手机号已存在，请更换后重试' }
  }

  if (state.source === 'mock') {
    return mockData.registerMini({
      name,
      phone,
      region,
      account,
      password
    })
  }

  const nextId =
    Math.max(
      0,
      ...state.users.map((item) => (Number.isFinite(Number(item.id)) ? Number(item.id) : 0))
    ) + 1

  await addCloudDoc(COLLECTIONS.users, {
    legacyId: nextId,
    account,
    password: hashPassword(password),
    name,
    phone,
    region,
    role: '普通员工',
    roleCode: 'EMPLOYEE',
    status: '启用'
  })

  await addOperationLog({
    type: '员工账号',
    action: '自助注册员工',
    module: '小程序登录',
    operator: name,
    target: `${name} / ${account}`,
    detail: '小程序自助注册普通员工账号'
  })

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

async function getSystemConfigs() {
  const state = await loadDataState()
  return state.configs
    .filter((item) => item.key !== ADMIN_PASSWORD_CONFIG_KEY)
    .map((item) => ({
      key: item.key,
      value: item.value,
      desc: item.desc || ''
    }))
}

async function updateSystemConfigs(settings = []) {
  const state = await loadDataState()
  const normalized = settings.map((item) => ({
    key: String(item.key || '').trim(),
    value: String(item.value || '').trim(),
    desc: String(item.desc || '').trim()
  }))

  if (state.source === 'mock') {
    return mockData.updateSystemConfigs(normalized)
  }

  const context = getCloudContext()
  const existing = await getAllDocs(COLLECTIONS.configs)
  const byKey = new Map(existing.map((item) => [item.configKey, item]))

  for (const item of normalized) {
    const matched = byKey.get(item.key)
    if (matched) {
      await updateCloudDoc(COLLECTIONS.configs, matched._id, {
        configValue: item.value,
        desc: item.desc,
        updatedAt: formatDateTime()
      })
    } else {
      await addCloudDoc(COLLECTIONS.configs, {
        configKey: item.key,
        configValue: item.value,
        desc: item.desc,
        updatedAt: formatDateTime()
      })
    }
  }

  await addOperationLog({
    type: '系统配置',
    action: '更新系统配置',
    module: '系统设置',
    operator: '系统管理员',
    target: '系统配置',
    detail: `更新 ${normalized.length} 条配置`
  })

  return normalized
}

async function getRuleSettings() {
  const configs = await getSystemConfigs()
  return getRuleSettingsFromConfigs(configs)
}

async function listStores(params = '') {
  const state = await loadDataState()
  const payload = typeof params === 'string' ? { keyword: params } : (params || {})
  const text = String(payload.keyword || '').trim()
  const includeDisabled = payload.includeDisabled === true
  const visibleStores = getVisibleStores(state.stores, getCurrentUser(payload))
  return visibleStores.filter((item) => {
    if (!includeDisabled && isDisabledStore(item)) return false
    if (!text) return true
    return item.name.includes(text) || item.address.includes(text)
  }).map((item) => clone(item))
}

async function listMapStores(params = {}) {
  return listStores(params)
}

async function getStoreDetail(params = {}) {
  const state = await loadDataState()
  const payload = typeof params === 'object' ? params : { storeId: params }
  const normalizedId = normalizeId(payload.storeId)
  const store = state.stores.find((item) => normalizeId(item.id) === normalizedId)
  if (!store) {
    return null
  }
  if (isDisabledStore(store) && !payload.includeDisabled) {
    return null
  }
  if (!canViewAllStores(getCurrentUser(payload)) && getUserId(getCurrentUser(payload)) && normalizeId(store.ownerId) !== getUserId(getCurrentUser(payload))) {
    return null
  }

  const visitRecords = state.visits
    .filter((item) => normalizeId(item.storeId) === normalizedId)
    .sort((left, right) => String(right.visitAt).localeCompare(String(left.visitAt)))
    .map((item) => ({
      id: item.id,
      visitAt: item.visitAt,
      remark: item.remark,
      photoCount: item.photoCount,
      photos: Array.isArray(item.photos) ? clone(item.photos) : [],
      latitude: toNumber(item.latitude, 0),
      longitude: toNumber(item.longitude, 0),
      accuracy: toNumber(item.accuracy, 0),
      locationText: item.locationText || ''
    }))

  const transferLogs = state.transfers
    .filter((item) => normalizeId(item.storeId) === normalizedId)
    .sort((left, right) => String(right.transferredAt).localeCompare(String(left.transferredAt)))
    .map((item) => clone(item))

  return {
    ...clone(store),
    visitRecords,
    transferLogs
  }
}

async function checkDuplicateStore(params = {}) {
  const state = await loadDataState()
  const payload = typeof params === 'string' ? { storeName: params } : (params || {})
  const storeName = String(payload.storeName || payload.name || '').trim()
  const ruleSettings = getRuleSettingsFromConfigs(state.configs)
  const radius = toNumber(payload.duplicateRadiusMeters, ruleSettings.duplicateStoreRadiusMeters)
  const sameNameStores = state.stores.filter((item) => item.name === storeName)
  const duplicateStore = hasLocation(payload)
    ? sameNameStores
      .map((item) => ({ ...item, distanceMeters: Math.round(getDistanceMeters(payload, item)) }))
      .find((item) => item.distanceMeters <= radius) || null
    : sameNameStores[0] || null
  return {
    duplicateStore,
    duplicateRadiusMeters: radius
  }
}

async function createStore(payload = {}) {
  const state = await loadDataState()
  const ruleSettings = getRuleSettingsFromConfigs(state.configs)
  const name = String(payload.name || '').trim()
  const contactPhone = String(payload.contactPhone || '').trim()
  const contactName = String(payload.contactName || '老板').trim()
  const address = String(payload.address || '').trim()
  const latitude = toNumber(payload.latitude, 0)
  const longitude = toNumber(payload.longitude, 0)
  const accuracy = toNumber(payload.accuracy, 0)
  const remark = String(payload.remark || '').trim()
  const locationText = String(payload.locationText || '').trim()
  const currentUser = getCurrentUser(payload) || {}
  const ownerUserId = payload.ownerUserId || payload.ownerId || payload.userId || currentUser.id || 1
  const uploadedPhotos = Array.isArray(payload.uploadedPhotos) ? payload.uploadedPhotos : []
  const firstPhotos = normalizeUploadedPhotos(uploadedPhotos, '开店首照')

  if (!name || !contactPhone) {
    return { error: '店名和联系电话不能为空' }
  }

  if (uploadedPhotos.length < ruleSettings.minStorePhotoCount) {
    return { error: `至少需要 ${ruleSettings.minStorePhotoCount} 张首照` }
  }

  const duplicateStore = hasLocation({ latitude, longitude })
    ? state.stores
      .filter((item) => item.name === name)
      .map((item) => ({ ...item, distanceMeters: Math.round(getDistanceMeters({ latitude, longitude }, item)) }))
      .find((item) => item.distanceMeters <= ruleSettings.duplicateStoreRadiusMeters) || null
    : state.stores.find((item) => item.name === name) || null
  if (duplicateStore) {
    return { duplicateStore, errorCode: 'DUPLICATE_STORE', error: '发现重复门店' }
  }

  const owner = state.users.find((item) => normalizeId(item.id) === normalizeId(ownerUserId)) || state.users[0] || null
  const submittedAt = formatDateTime()
  const nextId =
    Math.max(
      0,
      ...state.stores.map((item) => (Number.isFinite(Number(item.id)) ? Number(item.id) : 0))
    ) + 1

  const newStore = {
    id: nextId,
    name,
    ownerId: owner ? owner.id : 1,
    ownerName: owner ? owner.name : (payload.ownerName || '未分配'),
    ownerAccount: owner ? owner.account : (payload.ownerAccount || ''),
    address,
    latitude,
    longitude,
    contactName,
    contactPhone,
    accuracy,
    locationText,
    remark,
    createdById: currentUser.id || ownerUserId,
    createdByName: currentUser.name || payload.ownerName || '',
    createdByAccount: currentUser.account || payload.ownerAccount || '',
    openedAt: submittedAt,
    lastVisitAt: submittedAt,
    patrolDays: 0,
    statusText: '正常跟进',
    firstPhotoLabel: '开店首照',
    firstPhotoDesc: `本次开店已提交 ${uploadedPhotos.length} 张照片，后续可在门店详情中查看。`,
    firstPhotos
  }

  if (state.source === 'mock') {
    mockData.stores.unshift({
      ...newStore,
      transferLogs: [],
      visitRecords: []
    })
  } else {
    await addCloudDoc(COLLECTIONS.stores, {
      legacyId: newStore.id,
      name: newStore.name,
      ownerUserId: newStore.ownerId,
      ownerName: newStore.ownerName,
      ownerAccount: newStore.ownerAccount,
      addressText: newStore.address,
      latitude: newStore.latitude,
      longitude: newStore.longitude,
      accuracy: newStore.accuracy,
      locationText: newStore.locationText,
      contactName: newStore.contactName,
      contactPhone: newStore.contactPhone,
      remark: newStore.remark,
      openedAt: newStore.openedAt,
      lastVisitAt: newStore.lastVisitAt,
      firstPhotoLabel: newStore.firstPhotoLabel,
      firstPhotoDesc: newStore.firstPhotoDesc,
      firstPhotos: newStore.firstPhotos,
      createdById: newStore.createdById,
      createdByName: newStore.createdByName,
      createdByAccount: newStore.createdByAccount
    })
  }

  return {
    id: newStore.id,
    name: newStore.name,
    contactPhone: newStore.contactPhone,
    address: newStore.address,
    latitude: newStore.latitude,
    longitude: newStore.longitude,
    accuracy: newStore.accuracy,
    locationText: newStore.locationText,
    ownerId: newStore.ownerId,
    ownerName: newStore.ownerName,
    ownerAccount: newStore.ownerAccount,
    uploadedPhotoCount: uploadedPhotos.length,
    requiredPhotoCount: ruleSettings.minStorePhotoCount,
    submittedAt
  }
}

async function createVisit(payload = {}) {
  const state = await loadDataState()
  const ruleSettings = getRuleSettingsFromConfigs(state.configs)
  const normalizedStoreId = normalizeId(payload.storeId)
  const store = state.stores.find((item) => normalizeId(item.id) === normalizedStoreId)
  const selectedPhotos = Array.isArray(payload.selectedPhotos) ? payload.selectedPhotos : []
  const remark = String(payload.remark || '').trim()
  const latitude = toNumber(payload.latitude, 0)
  const longitude = toNumber(payload.longitude, 0)
  const accuracy = toNumber(payload.accuracy, 0)
  const locationText = String(payload.locationText || '').trim()
  const currentUser = getCurrentUser(payload) || {}
  const visitorId = payload.visitorId || currentUser.id || (store && store.ownerId)
  const visitorName = payload.visitorName || currentUser.name || (store && store.ownerName) || ''
  const visitorAccount = payload.visitorAccount || currentUser.account || ''
  const photos = normalizeUploadedPhotos(selectedPhotos, '巡店照片')

  if (!store) {
    return { error: '门店不存在' }
  }
  if (isDisabledStore(store)) {
    return { error: '门店已停用，不能提交巡店' }
  }

  if (selectedPhotos.length < ruleSettings.minStorePhotoCount) {
    return { error: `至少需要 ${ruleSettings.minStorePhotoCount} 张巡店照片` }
  }

  if (!hasLocation(payload)) {
    return { error: '请先获取巡店现场定位' }
  }

  if (!canViewAllStores(currentUser) && getUserId(currentUser) && normalizeId(store.ownerId) !== getUserId(currentUser)) {
    return { errorCode: 'VISIT_FORBIDDEN', error: '无权提交该门店巡店' }
  }

  const submittedAt = formatDateTime()
  const nextId =
    Math.max(
      0,
      ...state.visits.map((item) => (Number.isFinite(Number(item.id)) ? Number(item.id) : 0))
    ) + 1

  const visit = {
    id: nextId,
    visitedAt: submittedAt,
    visitAt: submittedAt,
    employeeId: visitorId,
    storeId: store.id,
    employeeName: visitorName,
    visitorId,
    visitorName,
    visitorAccount,
    storeName: store.name,
    photoCount: selectedPhotos.length,
    remark,
    photos,
    latitude,
    longitude,
    accuracy,
    locationText
  }

  if (state.source === 'mock') {
    mockData.visitRecords.unshift(visit)
    const targetStore = mockData.stores.find((item) => normalizeId(item.id) === normalizedStoreId)
    if (targetStore) {
      targetStore.lastVisitAt = submittedAt
      targetStore.patrolDays = 0
      targetStore.statusText = '正常跟进'
      targetStore.visitRecords = targetStore.visitRecords || []
      targetStore.visitRecords.unshift({
        id: visit.id,
        visitAt: submittedAt,
        visitorId,
        visitorName,
        visitorAccount,
        remark,
        photoCount: selectedPhotos.length,
        latitude,
        longitude,
        accuracy,
        locationText
      })
    }
  } else {
    await addCloudDoc(COLLECTIONS.visits, {
      legacyId: visit.id,
      storeId: visit.storeId,
      userId: visit.employeeId,
      employeeName: visit.employeeName,
      visitorId: visit.visitorId,
      visitorName: visit.visitorName,
      visitorAccount: visit.visitorAccount,
      storeName: visit.storeName,
      remark: visit.remark,
      photoCount: visit.photoCount,
      photos: visit.photos,
      latitude: visit.latitude,
      longitude: visit.longitude,
      accuracy: visit.accuracy,
      locationText: visit.locationText,
      visitAt: visit.visitAt
    })

    const cloudStore = state.stores.find((item) => normalizeId(item.id) === normalizedStoreId)
    if (cloudStore) {
      await updateCloudDoc(COLLECTIONS.stores, cloudStore.docId, {
        lastVisitAt: submittedAt,
        statusText: '正常跟进'
      })
    }
  }

  return {
    visitRecordId: visit.id,
    storeId: store.id,
    visitorId,
    visitorName,
    visitorAccount,
    photoCount: selectedPhotos.length,
    requiredPhotoCount: ruleSettings.minStorePhotoCount,
    latitude,
    longitude,
    accuracy,
    locationText,
    remark,
    submittedAt
  }
}

async function getDashboardOverview(params = {}) {
  const state = await loadDataState()
  const stores = getVisibleStores(state.stores, getCurrentUser(params))
    .filter((item) => !isDisabledStore(item))
  const overdueStores = stores.filter((item) => item.patrolDays >= 7)
  const recentStore = [...stores].sort((left, right) => left.patrolDays - right.patrolDays)[0] || null
  const today = new Date()
  const todayPrefix = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')
  const visibleStoreIds = new Set(stores.map((item) => normalizeId(item.id)))
  const todayVisitCount = state.visits.filter((item) => {
    return visibleStoreIds.has(normalizeId(item.storeId))
      && String(item.visitAt || item.visitedAt || '').startsWith(todayPrefix)
  }).length

  return {
    totalStores: stores.length,
    totalUsers: state.users.length,
    todayVisitCount,
    overdueCount: overdueStores.length,
    normalCount: stores.length - overdueStores.length,
    overdueStores: overdueStores.slice(0, 2),
    recentStore
  }
}

async function listAdminUsers(keyword = '') {
  const state = await loadDataState()
  const text = String(keyword || '').trim()

  return state.users.filter((item) => {
    if (!text) return true
    return item.name.includes(text) || item.phone.includes(text) || item.region.includes(text) || String(item.account || '').includes(text)
  }).map((item) => ({
    id: item.id,
    account: item.account || '',
    name: item.name,
    phone: item.phone,
    region: item.region,
    role: item.role,
    status: item.status,
    storeCount: state.stores.filter((store) => normalizeId(store.ownerId) === normalizeId(item.id)).length,
    visitCount: state.visits.filter((visit) => normalizeId(visit.employeeId) === normalizeId(item.id)).length
  }))
}

async function saveAdminUser(payload = {}) {
  const state = await loadDataState()
  const id = payload.id ? normalizeId(payload.id) : ''
  const name = String(payload.name || '').trim()
  const phone = String(payload.phone || '').trim()
  const region = String(payload.region || '').trim()
  const role = String(payload.role || '').trim()
  const status = String(payload.status || '启用').trim()
  const account = normalizeAccount(payload.account)
  const rawPassword = String(payload.password || '').trim()
  const existing = state.users.find((item) => normalizeId(item.id) === id)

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

  const duplicate = state.users.find((item) => item.phone === phone && normalizeId(item.id) !== id)
  if (duplicate) {
    return { error: '手机号已存在，请更换后重试' }
  }

  const duplicateAccount = state.users.find((item) => normalizeAccount(item.account) === account && normalizeId(item.id) !== id)
  if (duplicateAccount) {
    return { error: '账号已存在，请更换后重试' }
  }

  if (state.source === 'mock') {
    return mockData.saveAdminUser({
      id: id ? Number(id) : undefined,
      name,
      phone,
      region,
      role,
      status,
      account,
      password: rawPassword
    })
  }

  const roleCode = resolveRoleCode(role)
  const password = rawPassword ? hashPassword(rawPassword) : (existing ? existing.password : '')

  if (existing) {
    await updateCloudDoc(COLLECTIONS.users, existing.docId, {
      name,
      phone,
      region,
      role,
      roleCode,
      status,
      account,
      password
    })

    const stores = state.stores.filter((item) => normalizeId(item.ownerId) === normalizeId(existing.id))
    for (const store of stores) {
      await updateCloudDoc(COLLECTIONS.stores, store.docId, {
        ownerName: name
      })
    }

    const visits = state.visits.filter((item) => normalizeId(item.employeeId) === normalizeId(existing.id))
    for (const visit of visits) {
      await updateCloudDoc(COLLECTIONS.visits, visit.docId, {
        employeeName: name
      })
    }

    await addOperationLog({
      type: '员工账号',
      action: rawPassword ? '编辑员工并重置密码' : '编辑员工',
      module: '员工管理',
      operator: '系统管理员',
      target: `${name} / ${account}`,
      detail: rawPassword ? '员工资料已更新，密码已重置' : '员工资料已更新'
    })

    return {
      user: {
        id: existing.id,
        account,
        name,
        phone,
        region,
        role,
        status,
        storeCount: stores.length,
        visitCount: visits.length
      },
      created: false
    }
  }

  const nextId =
    Math.max(
      0,
      ...state.users.map((item) => (Number.isFinite(Number(item.id)) ? Number(item.id) : 0))
    ) + 1

  await addCloudDoc(COLLECTIONS.users, {
    legacyId: nextId,
    account,
    password,
    name,
    phone,
    region,
    role,
    roleCode,
    status
  })

  await addOperationLog({
    type: '员工账号',
    action: '新增员工',
    module: '员工管理',
    operator: '系统管理员',
    target: `${name} / ${account}`,
    detail: '后台新增员工账号'
  })

  return {
    user: {
      id: nextId,
      account,
      name,
      phone,
      region,
      role,
      status,
      storeCount: 0,
      visitCount: 0
    },
    created: true
  }
}

async function listAdminStores(keyword = '') {
  const stores = await listStores({ keyword, includeDisabled: true })
  return stores.map(buildAdminStoreSummary)
}

async function getAdminStoreDetail(storeId) {
  const state = await loadDataState()
  const normalizedId = normalizeId(storeId)
  const store = state.stores.find((item) => normalizeId(item.id) === normalizedId)
  if (!store) {
    return null
  }

  const owner = state.users.find((item) => normalizeId(item.id) === normalizeId(store.ownerId)) || null
  const visitRecords = state.visits
    .filter((item) => normalizeId(item.storeId) === normalizedId)
    .sort((left, right) => String(right.visitAt).localeCompare(String(left.visitAt)))
    .map((item) => ({
      id: item.id,
      visitAt: item.visitAt,
      remark: item.remark,
      photoCount: item.photoCount,
      photos: Array.isArray(item.photos) ? clone(item.photos) : [],
      latitude: toNumber(item.latitude, 0),
      longitude: toNumber(item.longitude, 0),
      accuracy: toNumber(item.accuracy, 0),
      locationText: item.locationText || ''
    }))

  const transferLogs = state.transfers
    .filter((item) => normalizeId(item.storeId) === normalizedId)
    .sort((left, right) => String(right.transferredAt).localeCompare(String(left.transferredAt)))

  return {
    ...buildAdminStoreSummary(store),
    ownerPhone: owner ? owner.phone : '',
    ownerRegion: owner ? owner.region : '',
    firstPhotoLabel: store.firstPhotoLabel,
    firstPhotoDesc: store.firstPhotoDesc,
    firstPhotos: Array.isArray(store.firstPhotos) ? clone(store.firstPhotos) : [],
    latitude: store.latitude,
    longitude: store.longitude,
    visitRecords,
    transferLogs
  }
}

async function saveAdminStore(payload = {}) {
  const state = await loadDataState()
  const normalizedId = normalizeId(payload.id)
  const store = state.stores.find((item) => normalizeId(item.id) === normalizedId)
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

  if (state.source === 'mock') {
    return mockData.saveAdminStore({
      id: Number(normalizedId),
      name,
      contactName,
      phone,
      address,
      status
    })
  }

  await updateCloudDoc(COLLECTIONS.stores, store.docId, {
    name,
    contactName,
    contactPhone: phone,
    addressText: address,
    statusText: status
  })

  const relatedVisits = state.visits.filter((item) => normalizeId(item.storeId) === normalizedId)
  for (const visit of relatedVisits) {
    await updateCloudDoc(COLLECTIONS.visits, visit.docId, {
      storeName: name
    })
  }

  await addOperationLog({
    type: '门店档案',
    action: '编辑门店',
    module: '门店管理',
    operator: '系统管理员',
    target: name,
    detail: `门店档案已更新，状态为 ${status}`
  })

  return {
    store: buildAdminStoreSummary({
      ...store,
      name,
      contactName,
      contactPhone: phone,
      address,
      statusText: status
    })
  }
}

async function checkAdminStoreDeleteRisk(storeId) {
  const state = await loadDataState()
  const normalizedId = normalizeId(storeId)
  const store = state.stores.find((item) => normalizeId(item.id) === normalizedId)

  if (!store) {
    return { error: '门店不存在' }
  }

  const visits = state.visits.filter((item) => normalizeId(item.storeId) === normalizedId)
  const transfers = state.transfers.filter((item) => normalizeId(item.storeId) === normalizedId)
  const operationLogs = (state.operationLogs || []).filter((item) => String(item.target || '').trim() === store.name)
  const blockers = []

  if (visits.length) {
    blockers.push(`已有 ${visits.length} 条巡店记录`)
  }
  if (transfers.length || operationLogs.length) {
    blockers.push(`已有 ${transfers.length + operationLogs.length} 条操作记录`)
  }
  if (normalizeId(store.ownerId)) {
    blockers.push(`当前归属员工为 ${store.ownerName || store.ownerId}`)
  }

  return {
    store: buildAdminStoreSummary(store),
    canDelete: blockers.length === 0,
    blockers,
    recommendation: blockers.length ? '建议保留记录并使用停用/启用管理门店生命周期' : '未发现关联记录，可在二次确认后物理删除'
  }
}

async function updateAdminStoreStatus(payload = {}) {
  const state = await loadDataState()
  const normalizedId = normalizeId(payload.id)
  const status = String(payload.status || '').trim()
  const store = state.stores.find((item) => normalizeId(item.id) === normalizedId)

  if (!store) {
    return { error: '门店不存在' }
  }
  if (!['正常跟进', '已停用'].includes(status)) {
    return { error: '门店状态不支持该操作' }
  }

  const operatedBy = String(payload.operatedBy || '系统管理员').trim()
  const reason = String(payload.reason || '').trim()
  const operatedAt = formatDateTime()
  const action = status === '已停用' ? '停用门店' : '启用门店'
  const oldStatus = store.statusText || resolveStoreStatus(store.patrolDays)

  if (oldStatus === status) {
    return {
      store: buildAdminStoreSummary(store),
      changed: false
    }
  }

  if (state.source === 'mock') {
    const result = mockData.updateAdminStoreStatus({
      id: Number(normalizedId),
      status,
      operatedBy,
      reason
    })
    return {
      ...result,
      changed: true
    }
  }

  await updateCloudDoc(COLLECTIONS.stores, store.docId, {
    statusText: status,
    disabledAt: status === '已停用' ? operatedAt : '',
    disabledReason: status === '已停用' ? reason : ''
  })
  await addCloudDoc(COLLECTIONS.operationLogs, {
    legacyId: Date.now() + toNumber(store.id, 0),
    type: '门店状态',
    action,
    module: '门店管理',
    operator: operatedBy,
    target: store.name,
    detail: `${oldStatus} -> ${status}${reason ? `；${reason}` : ''}`,
    operatedAt
  })

  return {
    store: buildAdminStoreSummary({
      ...store,
      statusText: status
    }),
    changed: true
  }
}

async function transferStores(params = {}) {
  const state = await loadDataState()
  const storeIds = Array.isArray(params.storeIds) ? params.storeIds.map(normalizeId).filter(Boolean) : []
  const fromUserId = normalizeId(params.fromUserId)
  const targetUserId = normalizeId(params.targetUserId)

  if (!storeIds.length) {
    return { error: '请至少选择一个门店' }
  }
  if (!fromUserId || !targetUserId) {
    return { error: '请选择原员工和目标员工' }
  }
  if (fromUserId === targetUserId) {
    return { error: '原员工和目标员工不能相同' }
  }

  const sourceUser = state.users.find((item) => normalizeId(item.id) === fromUserId)
  const targetUser = state.users.find((item) => normalizeId(item.id) === targetUserId)

  if (!sourceUser || !targetUser) {
    return { error: '员工信息不存在' }
  }

  const selectedStores = state.stores.filter((item) => storeIds.includes(normalizeId(item.id)))
  if (selectedStores.length !== storeIds.length) {
    return { error: '存在无效门店，请刷新后重试' }
  }

  const invalidStore = selectedStores.find((item) => normalizeId(item.ownerId) !== fromUserId)
  if (invalidStore) {
    return { error: `门店“${invalidStore.name}”当前不属于所选原员工` }
  }

  const transferredAt = formatDateTime()

  if (state.source === 'mock') {
    return mockData.transferStores({
      storeIds: storeIds.map((item) => Number(item)),
      fromUserId: Number(fromUserId),
      targetUserId: Number(targetUserId),
      operatedBy: params.operatedBy,
      reason: params.reason
    })
  }

  for (const store of selectedStores) {
    await updateCloudDoc(COLLECTIONS.stores, store.docId, {
      ownerUserId: targetUser.id,
      ownerName: targetUser.name
    })
    await addCloudDoc(COLLECTIONS.transfers, {
      legacyId: Date.now() + toNumber(store.id, 0),
      storeId: store.id,
      fromUserId: sourceUser.id,
      fromUserName: sourceUser.name,
      targetUserId: targetUser.id,
      targetUserName: targetUser.name,
      operatedBy: params.operatedBy || '系统管理员',
      transferredAt,
      reason: String(params.reason || '').trim() || '后台手动移交'
    })
  }

  return {
    transferredCount: selectedStores.length,
    stores: selectedStores.map((item) => buildAdminStoreSummary({
      ...item,
      ownerId: targetUser.id,
      ownerName: targetUser.name
    })),
    fromUser: { id: sourceUser.id, name: sourceUser.name },
    targetUser: { id: targetUser.id, name: targetUser.name }
  }
}

async function listAdminVisits(keyword = '') {
  const state = await loadDataState()
  const text = String(keyword || '').trim()
  const records = state.visits.filter((item) => {
    if (!text) return true
    return item.employeeName.includes(text) || item.storeName.includes(text) || item.remark.includes(text)
  })

  return records.map((item) => clone(item))
}

async function listAdminOperationLogs(keyword = '') {
  const state = await loadDataState()
  const storeNameById = new Map(state.stores.map((item) => [normalizeId(item.id), item.name]))
  const transferLogs = state.transfers.map((item) => ({
    id: `transfer-${item.id}`,
    type: '门店移交',
    action: '移交门店',
    module: '门店管理',
    operator: item.operatedBy || '系统管理员',
    target: storeNameById.get(normalizeId(item.storeId)) || `门店 ${item.storeId}`,
    detail: `${item.fromUserName || '原员工'} -> ${item.targetUserName || '目标员工'}${item.reason ? `；${item.reason}` : ''}`,
    operatedAt: item.transferredAt || ''
  }))
  const operationLogs = (state.operationLogs || []).map((item) => ({
    id: `operation-${item.id}`,
    type: item.type || '系统操作',
    action: item.action || '操作记录',
    module: item.module || '后台',
    operator: item.operator || '系统管理员',
    target: item.target || '',
    detail: item.detail || '',
    operatedAt: item.operatedAt || ''
  }))

  const text = String(keyword || '').trim()
  const records = [...transferLogs, ...operationLogs]
    .filter((item) => {
      if (!text) return true
      return [item.type, item.action, item.module, item.operator, item.target, item.detail, item.operatedAt]
        .some((value) => String(value || '').includes(text))
    })
    .sort((left, right) => String(right.operatedAt).localeCompare(String(left.operatedAt)))

  return records
}

async function getVisitRecordById(visitId) {
  const state = await loadDataState()
  const record = state.visits.find((item) => normalizeId(item.id) === normalizeId(visitId))
  if (!record) return null
  const detail = clone(record)
  detail.photos = await resolvePhotoPreviewUrls(detail.photos)
  return detail
}

module.exports = {
  isCloudRuntimeEnabled: () => Boolean(getCloudContext()),
  loginAdmin,
  updateAdminPassword,
  loginMini,
  registerMini,
  getSystemConfigs,
  updateSystemConfigs,
  getRuleSettings,
  listStores,
  listMapStores,
  getStoreDetail,
  checkDuplicateStore,
  createStore,
  createVisit,
  getDashboardOverview,
  listAdminUsers,
  saveAdminUser,
  listAdminStores,
  getAdminStoreDetail,
  saveAdminStore,
  checkAdminStoreDeleteRisk,
  updateAdminStoreStatus,
  transferStores,
  listAdminVisits,
  listAdminOperationLogs,
  getVisitRecordById
}
