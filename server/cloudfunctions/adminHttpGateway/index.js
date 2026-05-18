const adminLogin = require('./cloudfunctions/adminLogin/index.js')
const adminPasswordUpdate = require('./cloudfunctions/adminPasswordUpdate/index.js')
const dashboardOverview = require('./cloudfunctions/dashboardOverview/index.js')
const adminUserPage = require('./cloudfunctions/adminUserPage/index.js')
const adminUserSave = require('./cloudfunctions/adminUserSave/index.js')
const adminStorePage = require('./cloudfunctions/adminStorePage/index.js')
const adminStoreDetail = require('./cloudfunctions/adminStoreDetail/index.js')
const adminStoreSave = require('./cloudfunctions/adminStoreSave/index.js')
const adminStoreDeleteCheck = require('./cloudfunctions/adminStoreDeleteCheck/index.js')
const adminStoreStatus = require('./cloudfunctions/adminStoreStatus/index.js')
const adminStoreTransfer = require('./cloudfunctions/adminStoreTransfer/index.js')
const adminVisitPage = require('./cloudfunctions/adminVisitPage/index.js')
const adminVisitDetail = require('./cloudfunctions/adminVisitDetail/index.js')
const adminOperationLogPage = require('./cloudfunctions/adminOperationLogPage/index.js')
const configDetail = require('./cloudfunctions/configDetail/index.js')
const configUpdate = require('./cloudfunctions/configUpdate/index.js')

const routeTable = {
  'POST /api/admin/login': adminLogin.main,
  'POST /api/admin/password/update': adminPasswordUpdate.main,
  'GET /api/admin/dashboard/overview': dashboardOverview.main,
  'POST /api/admin/user/page': adminUserPage.main,
  'POST /api/admin/user/save': adminUserSave.main,
  'POST /api/admin/store/page': adminStorePage.main,
  'GET /api/admin/store/detail': adminStoreDetail.main,
  'POST /api/admin/store/save': adminStoreSave.main,
  'POST /api/admin/store/delete-check': adminStoreDeleteCheck.main,
  'POST /api/admin/store/status': adminStoreStatus.main,
  'POST /api/admin/store/transfer': adminStoreTransfer.main,
  'POST /api/admin/visit/page': adminVisitPage.main,
  'GET /api/admin/visit/detail': adminVisitDetail.main,
  'POST /api/admin/log/page': adminOperationLogPage.main,
  'GET /api/admin/config/detail': configDetail.main,
  'POST /api/admin/config/update': configUpdate.main
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Content-Type': 'application/json; charset=utf-8'
}

function json(statusCode, payload) {
  return {
    statusCode,
    headers: corsHeaders,
    body: JSON.stringify(payload)
  }
}

function getPath(event = {}) {
  const requestContext = event.requestContext || {}
  const rawPath = event.path || event.rawPath || requestContext.path || '/'
  return rawPath.split('?')[0]
}

function getMethod(event = {}) {
  const requestContext = event.requestContext || {}
  return event.httpMethod || event.method || requestContext.httpMethod || 'GET'
}

function getQuery(event = {}) {
  if (event.queryStringParameters) return event.queryStringParameters
  if (event.query) return event.query

  const url = event.url || event.rawPath || event.path || ''
  const queryIndex = url.indexOf('?')
  if (queryIndex < 0) return {}

  return Object.fromEntries(new URLSearchParams(url.slice(queryIndex + 1)).entries())
}

function getBody(event = {}) {
  if (!event.body) return {}
  if (typeof event.body === 'object') return event.body

  try {
    const text = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body
    return text ? JSON.parse(text) : {}
  } catch (error) {
    return {}
  }
}

exports.main = async (event = {}) => {
  const method = getMethod(event)
  if (method === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: corsHeaders,
      body: ''
    }
  }

  const path = getPath(event)
  const routeKey = `${method} ${path}`
  const handler = routeTable[routeKey]

  if (!handler) {
    return json(404, {
      success: false,
      code: 'NOT_FOUND',
      message: `未找到接口：${routeKey}`,
      data: null
    })
  }

  try {
    const payload = {
      ...getQuery(event),
      ...(method === 'POST' ? getBody(event) : {})
    }
    const result = await handler(payload)
    return json(200, result)
  } catch (error) {
    console.error('[adminHttpGateway]', routeKey, error)
    return json(500, {
      success: false,
      code: 'INTERNAL_ERROR',
      message: error.message || '网关执行失败',
      data: null
    })
  }
}
