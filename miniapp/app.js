const { initCloud } = require('./services/cloud-api')

App({
  onLaunch() {
    initCloud()

    const launchLogs = wx.getStorageSync('launchLogs') || []
    launchLogs.unshift(Date.now())
    wx.setStorageSync('launchLogs', launchLogs)

    const currentUser = wx.getStorageSync('currentUser') || null
    this.globalData.currentUser = currentUser
  },

  globalData: {
    currentUser: null
  },

  setCurrentUser(user) {
    this.globalData.currentUser = user || null
    wx.setStorageSync('currentUser', this.globalData.currentUser)
  },

  clearCurrentUser() {
    this.globalData.currentUser = null
    wx.removeStorageSync('currentUser')
  }
})
