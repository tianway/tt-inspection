const { envConfig } = require('../config/env')

function getFileExt(path = '') {
  const matched = String(path).match(/\.([a-zA-Z0-9]+)(?:\?|$)/)
  return matched ? matched[1].toLowerCase() : 'jpg'
}

function chooseImages(count = 1) {
  return new Promise((resolve, reject) => {
    wx.chooseMedia({
      count,
      mediaType: ['image'],
      sourceType: ['camera', 'album'],
      sizeType: ['compressed'],
      success: (res) => {
        resolve(Array.isArray(res.tempFiles) ? res.tempFiles : [])
      },
      fail: reject
    })
  })
}

function uploadOneImage(file, scene = 'common') {
  const tempFilePath = file.tempFilePath || file.path || ''
  if (!tempFilePath) {
    return Promise.reject(new Error('图片路径无效'))
  }

  if (envConfig.useMockServices || !wx.cloud) {
    return Promise.resolve({
      tempFilePath,
      url: tempFilePath,
      size: file.size || 0,
      uploadedAt: Date.now()
    })
  }

  const ext = getFileExt(tempFilePath)
  const cloudPath = `binglang/${scene}/${Date.now()}-${Math.random().toString(16).slice(2)}.${ext}`

  return new Promise((resolve, reject) => {
    wx.cloud.uploadFile({
      cloudPath,
      filePath: tempFilePath,
      success: (res) => {
        resolve({
          tempFilePath,
          url: res.fileID,
          fileID: res.fileID,
          cloudPath,
          size: file.size || 0,
          uploadedAt: Date.now()
        })
      },
      fail: reject
    })
  })
}

async function chooseAndUploadImages(options = {}) {
  const count = options.count || 1
  const scene = options.scene || 'common'
  const files = await chooseImages(count)
  return Promise.all(files.map((file) => uploadOneImage(file, scene)))
}

module.exports = {
  chooseAndUploadImages
}
