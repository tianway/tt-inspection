function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    wx.getLocation({
      type: 'gcj02',
      altitude: false,
      success: (res) => {
        const latitude = Number(res.latitude)
        const longitude = Number(res.longitude)
        resolve({
          latitude,
          longitude,
          accuracy: res.accuracy || 0,
          locationText: `已获取当前位置：${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        })
      },
      fail: reject
    })
  })
}

function formatLocationError(error = {}) {
  const message = String(error.errMsg || error.message || '')
  if (message.includes('auth deny') || message.includes('authorize') || message.includes('permission')) {
    return '定位权限未开启，请允许小程序获取当前位置'
  }
  return '定位获取失败，请稍后重试或检查手机定位开关'
}

module.exports = {
  getCurrentLocation,
  formatLocationError
}
