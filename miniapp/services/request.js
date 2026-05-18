const { envConfig } = require('../config/env')

function request(options) {
  const { url, method = 'GET', data = {}, header = {} } = options
  return new Promise((resolve) => {
    wx.request({
      url: `${envConfig.apiBaseUrl}${url}`,
      method,
      data,
      header,
      success: (res) => resolve(res),
      fail: (error) => {
        resolve({
          success: false,
          error
        })
      }
    })
  })
}

module.exports = {
  request
}
