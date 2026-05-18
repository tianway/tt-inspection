const { envConfig } = require('../../config/env')
const { MOCK_ROLES } = require('../../constants/mock-data')
const { login, register } = require('../../services/api')
const { getCurrentUser } = require('../../utils/auth')

Page({
  data: {
    brandName: envConfig.brandName,
    roles: [],
    selectedRole: 'EMPLOYEE',
    account: '',
    password: '',
    mode: 'login',
    loggingIn: false,
    registering: false,
    registerForm: {
      name: '',
      phone: '',
      region: '',
      account: '',
      password: '',
      confirmPassword: ''
    }
  },

  onLoad() {
    this.syncRoles('EMPLOYEE')
  },

  onShow() {
    const currentUser = getCurrentUser()
    if (currentUser) {
      wx.redirectTo({
        url: '/pages/index/index'
      })
    }
  },

  syncRoles(selectedRole) {
    const roles = MOCK_ROLES.map((item) => ({
      ...item,
      selected: item.value === selectedRole
    }))
    this.setData({
      roles,
      selectedRole
    })
  },

  handleRoleTap(event) {
    const { role } = event.currentTarget.dataset
    this.syncRoles(role)
  },

  handleAccountInput(event) {
    this.setData({
      account: event.detail.value
    })
  },

  handlePasswordInput(event) {
    this.setData({
      password: event.detail.value
    })
  },

  handleModeTap(event) {
    const { mode } = event.currentTarget.dataset
    this.setData({
      mode: mode || 'login'
    })
  },

  handleRegisterInput(event) {
    const { field } = event.currentTarget.dataset
    if (!field) return
    this.setData({
      [`registerForm.${field}`]: event.detail.value
    })
  },

  async handleLogin() {
    const { account, password, selectedRole, roles } = this.data
    if (this.data.loggingIn) return

    if (!account || !password) {
      wx.showToast({
        title: '请输入账号和密码',
        icon: 'none'
      })
      return
    }

    const selectedRoleInfo = roles.find((item) => item.value === selectedRole)

    try {
      this.setData({ loggingIn: true })
      const result = await login({
        account,
        password,
        role: selectedRole
      })

      getApp().setCurrentUser({
        ...result.user,
        roleLabel: selectedRoleInfo ? selectedRoleInfo.label : result.user.roleLabel
      })

      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })

      setTimeout(() => {
        wx.redirectTo({
          url: '/pages/index/index'
        })
      }, 250)
    } catch (error) {
      wx.showToast({
        title: error.message || '登录失败',
        icon: 'none'
      })
    } finally {
      this.setData({ loggingIn: false })
    }
  },

  async handleRegister() {
    if (this.data.registering) return
    const form = this.data.registerForm

    try {
      this.setData({ registering: true })
      await register(form)
      wx.showToast({
        title: '注册成功',
        icon: 'success'
      })
      this.setData({
        mode: 'login',
        selectedRole: 'EMPLOYEE',
        account: form.account,
        password: '',
        registerForm: {
          name: '',
          phone: '',
          region: '',
          account: '',
          password: '',
          confirmPassword: ''
        }
      })
      this.syncRoles('EMPLOYEE')
    } catch (error) {
      wx.showToast({
        title: error.message || '注册失败',
        icon: 'none'
      })
    } finally {
      this.setData({ registering: false })
    }
  }
})
