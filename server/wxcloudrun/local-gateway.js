const http = require('http')

const adminLogin = require('../cloudfunctions/adminLogin/index.js')
const adminPasswordUpdate = require('../cloudfunctions/adminPasswordUpdate/index.js')
const dashboardOverview = require('../cloudfunctions/dashboardOverview/index.js')
const adminUserPage = require('../cloudfunctions/adminUserPage/index.js')
const adminUserSave = require('../cloudfunctions/adminUserSave/index.js')
const adminStorePage = require('../cloudfunctions/adminStorePage/index.js')
const adminStoreDetail = require('../cloudfunctions/adminStoreDetail/index.js')
const adminStoreSave = require('../cloudfunctions/adminStoreSave/index.js')
const adminStoreStatus = require('../cloudfunctions/adminStoreStatus/index.js')
const adminStoreTransfer = require('../cloudfunctions/adminStoreTransfer/index.js')
const adminVisitPage = require('../cloudfunctions/adminVisitPage/index.js')
const adminVisitDetail = require('../cloudfunctions/adminVisitDetail/index.js')
const adminOperationLogPage = require('../cloudfunctions/adminOperationLogPage/index.js')
const configDetail = require('../cloudfunctions/configDetail/index.js')
const configUpdate = require('../cloudfunctions/configUpdate/index.js')

const PORT = Number(process.env.PORT || 8080)
const HOST = process.env.HOST || '0.0.0.0'

const routeTable = {
  'POST /api/admin/login': adminLogin.main,
  'POST /api/admin/password/update': adminPasswordUpdate.main,
  'GET /api/admin/dashboard/overview': dashboardOverview.main,
  'POST /api/admin/user/page': adminUserPage.main,
  'POST /api/admin/user/save': adminUserSave.main,
  'POST /api/admin/store/page': adminStorePage.main,
  'GET /api/admin/store/detail': adminStoreDetail.main,
  'POST /api/admin/store/save': adminStoreSave.main,
  'POST /api/admin/store/status': adminStoreStatus.main,
  'POST /api/admin/store/transfer': adminStoreTransfer.main,
  'POST /api/admin/visit/page': adminVisitPage.main,
  'GET /api/admin/visit/detail': adminVisitDetail.main,
  'POST /api/admin/log/page': adminOperationLogPage.main,
  'GET /api/admin/config/detail': configDetail.main,
  'POST /api/admin/config/update': configUpdate.main
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  })
  res.end(JSON.stringify(payload))
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', () => {
      if (!raw) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(raw))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {})
    return
  }

  const url = new URL(req.url, `http://${req.headers.host}`)

  if (req.method === 'GET' && url.pathname === '/health') {
    sendJson(res, 200, {
      success: true,
      code: 'OK',
      message: 'healthy',
      data: {
        service: 'tt-admin-gateway',
        uptime: Math.round(process.uptime())
      }
    })
    return
  }

  const routeKey = `${req.method} ${url.pathname}`
  const handler = routeTable[routeKey]

  if (!handler) {
    sendJson(res, 404, {
      success: false,
      code: 'NOT_FOUND',
      message: `未找到接口：${routeKey}`,
      data: null
    })
    return
  }

  try {
    const body = req.method === 'POST' ? await collectBody(req) : {}
    const query = Object.fromEntries(url.searchParams.entries())
    const event = { ...query, ...body }
    const result = await handler(event)
    sendJson(res, 200, result)
  } catch (error) {
    sendJson(res, 500, {
      success: false,
      code: 'INTERNAL_ERROR',
      message: error.message || '网关执行失败',
      data: null
    })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`Local gateway running at http://${HOST}:${PORT}`)
})


