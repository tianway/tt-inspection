const { MOCK_ROLES, MOCK_STORES, getStoreById } = require('../constants/mock-data')
const { DEFAULT_SYSTEM_SETTINGS, normalizeSystemSettings } = require('../constants/system-settings')

function clone(data) {
  return JSON.parse(JSON.stringify(data))
}

function wait(result, delay = 120) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(clone(result)), delay)
  })
}

function resolveRoleLabel(roleValue) {
  const role = MOCK_ROLES.find((item) => item.value === roleValue)
  return role ? role.label : '\u666e\u901a\u5458\u5de5'
}

function resolveMockUser(payload = {}) {
  const account = String(payload.account || '').trim()
  const role = payload.role || 'EMPLOYEE'

  if (role === 'AGENT_ADMIN') {
    return {
      id: 9001,
      name: '\u4ee3\u7406\u7ba1\u7406\u5458',
      account,
      role,
      roleLabel: resolveRoleLabel(role)
    }
  }

  return {
    id: account === 'lisi' ? 2 : 1,
    name: account === 'lisi' ? '\u674e\u56db' : '\u5f20\u5f3a',
    account,
    role,
    roleLabel: resolveRoleLabel(role)
  }
}

function canViewAllStores(user = {}) {
  return user.role === 'AGENT_ADMIN'
}

function getOwnerId(store) {
  if (store.ownerId) return Number(store.ownerId)
  return Number(store.id) === 3 ? 2 : 1
}

function normalizeStoreOwner(store) {
  if (!store) return null
  const ownerId = getOwnerId(store)
  const ownerName = store.ownerId ? store.ownerName : (ownerId === 2 ? '\u674e\u56db' : store.ownerName)
  return {
    ...store,
    ownerId,
    ownerName,
    ownerAccount: store.ownerAccount || (ownerId === 2 ? 'lisi' : 'zhangqiang')
  }
}

function getVisibleStores(user = {}) {
  const stores = MOCK_STORES.map(normalizeStoreOwner)
  if (canViewAllStores(user)) return stores
  return stores.filter((item) => Number(item.ownerId) === Number(user.id))
}

function getAllStores() {
  return MOCK_STORES.map(normalizeStoreOwner)
}

function buildMockPhotos(prefix = 'photo') {
  return [
    {
      id: `${prefix}-front`,
      label: '\u95e8\u5934\u7167\u7247',
      url: '/assets/mock/store-front.png'
    },
    {
      id: `${prefix}-display`,
      label: '\u9648\u5217\u7167\u7247',
      url: '/assets/mock/display-shelf.png'
    },
    {
      id: `${prefix}-scene`,
      label: '\u73b0\u573a\u7167\u7247',
      url: '/assets/mock/scene-photo.png'
    }
  ]
}

function normalizePhoto(photo = {}, index = 0, prefix = 'photo') {
  return {
    id: photo.id || `${prefix}-${index}`,
    label: photo.label || `\u7167\u7247 ${index + 1}`,
    url: photo.url || photo.tempFilePath || '/assets/mock/scene-photo.png',
    tempFilePath: photo.tempFilePath || photo.url || ''
  }
}

function normalizeVisitRecord(record = {}, index = 0) {
  const photos = Array.isArray(record.photos) && record.photos.length
    ? record.photos.map((photo, photoIndex) => normalizePhoto(photo, photoIndex, `visit-${record.id || index}`))
    : buildMockPhotos(`visit-${record.id || index}`).slice(0, Number(record.photoCount) || 1)
  return {
    ...record,
    photos,
    photoCount: Number(record.photoCount) || photos.length
  }
}

function normalizeStorePhotos(store) {
  if (!store) return null
  const firstPhotos = Array.isArray(store.firstPhotos) && store.firstPhotos.length
    ? store.firstPhotos.map((photo, index) => normalizePhoto(photo, index, `store-${store.id}`))
    : buildMockPhotos(`store-${store.id}`)
  const visitRecords = Array.isArray(store.visitRecords)
    ? store.visitRecords.map(normalizeVisitRecord)
    : []
  return {
    ...store,
    firstPhotos,
    visitRecords
  }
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

function login(payload) {
  const { account, password } = payload
  if (!account || !password) {
    return Promise.reject(new Error('\u8d26\u53f7\u548c\u5bc6\u7801\u4e0d\u80fd\u4e3a\u7a7a'))
  }

  return wait({
    token: 'mock-token',
    user: resolveMockUser(payload)
  })
}

function register(payload = {}) {
  const name = String(payload.name || '').trim()
  const phone = String(payload.phone || '').trim()
  const region = String(payload.region || '').trim()
  const account = String(payload.account || '').trim()
  const password = String(payload.password || '').trim()
  const confirmPassword = String(payload.confirmPassword || payload.password || '').trim()

  if (!name || !phone || !region || !account || !password) {
    return Promise.reject(new Error('姓名、手机号、区域、账号和密码不能为空'))
  }
  if (password.length < 6) {
    return Promise.reject(new Error('密码长度不能少于 6 位'))
  }
  if (password !== confirmPassword) {
    return Promise.reject(new Error('两次输入的密码不一致'))
  }

  return wait({
    created: true,
    user: {
      id: Date.now(),
      name,
      account,
      role: 'EMPLOYEE',
      roleLabel: '普通员工'
    }
  })
}

function listStores(params = {}) {
  const keyword = (params.keyword || '').trim()
  const stores = getVisibleStores(params.currentUser).filter((item) => {
    if (!keyword) return true
    return item.name.includes(keyword) || item.address.includes(keyword)
  })
  return wait(stores)
}

function getStoreDetail(storeId, params = {}) {
  const store = normalizeStorePhotos(normalizeStoreOwner(getStoreById(storeId)))
  if (!store) {
    return Promise.reject(new Error('\u95e8\u5e97\u4e0d\u5b58\u5728'))
  }
  if (!canViewAllStores(params.currentUser) && Number(store.ownerId) !== Number(params.currentUser && params.currentUser.id)) {
    return Promise.reject(new Error('\u65e0\u6743\u67e5\u770b\u8be5\u95e8\u5e97'))
  }
  return wait(store)
}

function getMapStores(params = {}) {
  return wait(getVisibleStores(params.currentUser))
}

function getWorkbenchSummary(params = {}) {
  const stores = getVisibleStores(params.currentUser)
  const totalStores = stores.length
  const overdueStores = stores.filter((item) => item.patrolDays >= 7)
  const recentStore = [...stores].sort((left, right) => left.patrolDays - right.patrolDays)[0] || null

  return wait({
    totalStores,
    overdueCount: overdueStores.length,
    normalCount: totalStores - overdueStores.length,
    overdueStores: overdueStores.slice(0, 2),
    recentStore
  })
}

function checkDuplicateStore(params = {}) {
  const payload = typeof params === 'string' ? { storeName: params } : params
  const storeName = String(payload.storeName || payload.name || '').trim()
  const normalizedSettings = normalizeSystemSettings(DEFAULT_SYSTEM_SETTINGS)
  const radius = Number(payload.duplicateRadiusMeters) || normalizedSettings.duplicateRadiusMeters
  const sameNameStores = getAllStores().filter((item) => item.name === storeName)
  const duplicateStore = hasLocation(payload)
    ? sameNameStores
      .map((item) => ({
        ...item,
        distanceMeters: Math.round(getDistanceMeters(payload, item))
      }))
      .find((item) => item.distanceMeters <= radius) || null
    : sameNameStores[0] || null

  return wait({
    duplicateStore,
    duplicateRadiusMeters: radius
  })
}

function createStore(payload = {}) {
  const { name, contactPhone, address, latitude, longitude, accuracy, locationText = '', remark = '', uploadedPhotos = [] } = payload
  const currentUser = payload.currentUser || {}
  const normalizedSettings = normalizeSystemSettings(DEFAULT_SYSTEM_SETTINGS)
  if (!String(name || '').trim() || !String(contactPhone || '').trim()) {
    return Promise.reject(new Error('\u5e97\u540d\u548c\u8054\u7cfb\u7535\u8bdd\u4e0d\u80fd\u4e3a\u7a7a'))
  }

  if (!Array.isArray(uploadedPhotos) || uploadedPhotos.length < normalizedSettings.minPhotoCount) {
    return Promise.reject(new Error(`\u81f3\u5c11\u9700\u8981 ${normalizedSettings.minPhotoCount} \u5f20\u9996\u7167`))
  }

  const duplicatePayload = getAllStores()
    .filter((item) => item.name === String(name).trim())
    .map((item) => ({
      ...item,
      distanceMeters: Math.round(getDistanceMeters({ latitude, longitude }, item))
    }))
    .find((item) => item.distanceMeters <= normalizedSettings.duplicateRadiusMeters) || null
  const duplicateStore = duplicatePayload
  if (duplicateStore) {
    return Promise.reject(new Error('\u53d1\u73b0\u91cd\u590d\u95e8\u5e97'))
  }

  const createdStore = {
    id: Date.now(),
    name: String(name).trim(),
    ownerId: Number(payload.ownerId || currentUser.id) || 1,
    ownerName: payload.ownerName || currentUser.name || '\u5f20\u5f3a',
    ownerAccount: payload.ownerAccount || currentUser.account || 'zhangqiang',
    address: String(address || '').trim(),
    latitude: Number(latitude) || 0,
    longitude: Number(longitude) || 0,
    locationText,
    remark,
    createdById: Number(currentUser.id) || Number(payload.ownerId) || 1,
    createdByName: currentUser.name || payload.ownerName || '\u5f20\u5f3a',
    createdByAccount: currentUser.account || payload.ownerAccount || 'zhangqiang',
    contactName: String(payload.contactName || '').trim() || String(name).trim(),
    contactPhone: String(contactPhone).trim(),
    openedAt: '\u521a\u521a',
    lastVisitAt: '\u6682\u65e0\u5de1\u5e97',
    patrolDays: 0,
    statusText: '\u6b63\u5e38\u8ddf\u8fdb',
    firstPhotoLabel: '\u95e8\u5934\u9996\u7167',
    firstPhotoDesc: `\u5df2\u4e0a\u4f20 ${uploadedPhotos.length} \u5f20\u5f00\u5e97\u9996\u7167\u3002`,
    firstPhotos: uploadedPhotos.map((photo, index) => normalizePhoto(photo, index, `store-new-${Date.now()}`)),
    visitRecords: [],
    accuracy: Number(accuracy) || 0,
    uploadedPhotoCount: uploadedPhotos.length
  }

  MOCK_STORES.unshift(createdStore)
  return wait(createdStore)
}

function createVisit(payload = {}) {
  const { storeId, selectedPhotos = [], remark = '', latitude, longitude, accuracy, locationText = '' } = payload
  const store = normalizeStoreOwner(getStoreById(storeId))
  const normalizedSettings = normalizeSystemSettings(DEFAULT_SYSTEM_SETTINGS)

  if (!store) {
    return Promise.reject(new Error('\u95e8\u5e97\u4e0d\u5b58\u5728'))
  }

  if (!canViewAllStores(payload.currentUser) && Number(store.ownerId) !== Number(payload.currentUser && payload.currentUser.id)) {
    return Promise.reject(new Error('\u65e0\u6743\u63d0\u4ea4\u8be5\u95e8\u5e97\u5de1\u5e97'))
  }

  if (!Array.isArray(selectedPhotos) || selectedPhotos.length < normalizedSettings.minPhotoCount) {
    return Promise.reject(new Error(`\u81f3\u5c11\u9700\u8981 ${normalizedSettings.minPhotoCount} \u5f20\u5de1\u5e97\u7167\u7247`))
  }

  if (!hasLocation(payload)) {
    return Promise.reject(new Error('\u8bf7\u5148\u83b7\u53d6\u5de1\u5e97\u73b0\u573a\u5b9a\u4f4d'))
  }

  const visitorId = Number(payload.visitorId || (payload.currentUser && payload.currentUser.id)) || 1
  const visitorName = payload.visitorName || (payload.currentUser && payload.currentUser.name) || '\u5f20\u5f3a'
  const visitorAccount = payload.visitorAccount || (payload.currentUser && payload.currentUser.account) || 'zhangqiang'
  const visitRecord = {
    visitRecordId: Date.now(),
    id: Date.now(),
    storeId: store.id,
    storeName: store.name,
    visitorId,
    visitorName,
    visitorAccount,
    photoCount: selectedPhotos.length,
    photos: selectedPhotos.map((photo, index) => normalizePhoto(photo, index, `visit-new-${Date.now()}`)),
    visitAt: '\u521a\u521a',
    latitude: Number(latitude) || 0,
    longitude: Number(longitude) || 0,
    accuracy: Number(accuracy) || 0,
    locationText,
    remark
  }

  const sourceStore = getStoreById(storeId)
  if (sourceStore) {
    sourceStore.visitRecords = Array.isArray(sourceStore.visitRecords) ? sourceStore.visitRecords : []
    sourceStore.visitRecords.unshift({
      id: visitRecord.id,
      visitAt: visitRecord.visitAt,
      visitorId,
      visitorName,
      visitorAccount,
      remark: remark || '\u672c\u6b21\u5de1\u5e97\u672a\u586b\u5199\u5907\u6ce8',
      photoCount: selectedPhotos.length,
      latitude: visitRecord.latitude,
      longitude: visitRecord.longitude,
      accuracy: visitRecord.accuracy,
      locationText,
      photos: visitRecord.photos
    })
    sourceStore.lastVisitAt = visitRecord.visitAt
    sourceStore.patrolDays = 0
    sourceStore.statusText = '\u6b63\u5e38\u8ddf\u8fdb'
  }

  return wait(visitRecord)
}

function getSystemSettings() {
  return wait(DEFAULT_SYSTEM_SETTINGS)
}

module.exports = {
  login,
  register,
  listStores,
  getStoreDetail,
  getMapStores,
  getWorkbenchSummary,
  getSystemSettings,
  checkDuplicateStore,
  createStore,
  createVisit
}
