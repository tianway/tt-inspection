const { envConfig } = require('../config/env')

function ensureCloudReady() {
  if (typeof wx === 'undefined' || !wx.cloud) {
    throw new Error('当前环境未启用云开发')
  }
}

function normalizeCloudError(error) {
  const message = error && (error.errMsg || error.message)
    ? String(error.errMsg || error.message)
    : ''

  if (message.includes('Env Not Exists')) {
    return new Error(`云环境不存在或无权限访问：${envConfig.cloudEnvId}`)
  }

  return new Error(message || '云函数调用失败')
}

function callFunction(name, data = {}) {
  ensureCloudReady()

  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name,
      data,
      success: (res) => {
        const result = res.result || {}
        if (result.success === false) {
          reject(new Error(result.message || '云函数调用失败'))
          return
        }
        resolve(result.data)
      },
      fail: (error) => {
        reject(normalizeCloudError(error))
      }
    })
  })
}

function initCloud() {
  if (envConfig.useMockServices) return
  if (typeof wx === 'undefined' || !wx.cloud) return
  wx.cloud.init({
    env: envConfig.cloudEnvId,
    traceUser: true
  })
}

module.exports = {
  callFunction,
  initCloud
}
