function getCurrentUser() {
  if (typeof getApp !== 'function') {
    return null
  }
  const app = getApp()
  return app.globalData.currentUser || null
}

function redirectToLogin() {
  wx.redirectTo({
    url: '/pages/login/login'
  })
}

function requireAuth() {
  const currentUser = getCurrentUser()
  if (!currentUser) {
    redirectToLogin()
    return null
  }
  return currentUser
}

module.exports = {
  getCurrentUser,
  redirectToLogin,
  requireAuth
}
