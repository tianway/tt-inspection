const mockApi = require('./mock-api')
const { callFunction } = require('./cloud-api')
const { envConfig } = require('../config/env')
const { getCurrentUser } = require('../utils/auth')

function useMock() {
  return !!envConfig.useMockServices
}

function login(payload) {
  if (useMock()) return mockApi.login(payload)
  return callFunction('miniLogin', payload)
}

function register(payload) {
  if (useMock()) return mockApi.register(payload)
  return callFunction('miniRegister', payload)
}

function withCurrentUser(params = {}) {
  const currentUser = getCurrentUser()
  return {
    ...params,
    currentUser: currentUser
      ? {
        id: currentUser.id,
        name: currentUser.name,
        account: currentUser.account,
        role: currentUser.role,
        roleLabel: currentUser.roleLabel
      }
      : null
  }
}

function listStores(params = {}) {
  const payload = withCurrentUser(params)
  if (useMock()) return mockApi.listStores(payload)
  return callFunction('storeList', payload)
}

function getStoreDetail(storeId) {
  const payload = withCurrentUser({ storeId })
  if (useMock()) return mockApi.getStoreDetail(storeId, payload)
  return callFunction('storeDetail', payload)
}

function getMapStores() {
  const payload = withCurrentUser()
  if (useMock()) return mockApi.getMapStores(payload)
  return callFunction('mapStores', payload)
}

function getWorkbenchSummary() {
  const payload = withCurrentUser()
  if (useMock()) return mockApi.getWorkbenchSummary(payload)
  return callFunction('dashboardOverview', payload)
}

function getSystemSettings() {
  if (useMock()) return mockApi.getSystemSettings()
  return callFunction('configDetail')
}

function checkDuplicateStore(params) {
  const payload = withCurrentUser(typeof params === 'string' ? { storeName: params } : (params || {}))
  if (useMock()) return mockApi.checkDuplicateStore(payload)
  return callFunction('storeCreateCheckDuplicate', payload)
}

function createStore(payload) {
  const nextPayload = withCurrentUser(payload)
  if (useMock()) return mockApi.createStore(nextPayload)
  return callFunction('storeCreate', nextPayload)
}

function createVisit(payload) {
  const nextPayload = withCurrentUser(payload)
  if (useMock()) return mockApi.createVisit(nextPayload)
  return callFunction('visitCreate', nextPayload)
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
