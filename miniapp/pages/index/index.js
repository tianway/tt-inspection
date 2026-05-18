const { envConfig } = require('../../config/env')
const { requireAuth, getCurrentUser } = require('../../utils/auth')
const { getWorkbenchSummary } = require('../../services/api')

Page({
  data: {
    brandName: envConfig.brandName,
    currentUser: null,
    todayLabel: '',
    heroAvatar: '巡',
    heroGreetingName: '同事',
    heroRoleLabel: '员工',
    loading: true,
    summary: {
      totalStores: 0,
      overdueCount: 0,
      normalCount: 0,
      overdueStores: [],
      recentStore: null
    },
    boardBadgeText: '节奏正常',
    rhythmTitle: '按计划推进',
    taskNoticeTitle: '今日重点任务',
    taskNoticeText: '当前暂无超期未巡门店',
    taskStore: null,
    entries: [
      {
        icon: '/assets/icons/store-list.svg',
        title: '门店跟进',
        desc: '查看待跟进门店',
        url: '/pages/store-list/store-list'
      },
      {
        icon: '/assets/icons/store-create.svg',
        title: '新建门店',
        desc: '录入信息并完成首照提交',
        url: '/pages/store-create/store-create'
      },
      {
        icon: '/assets/icons/store-map.svg',
        title: '地图巡店',
        desc: '按位置查看门店',
        url: '/pages/map/map'
      }
    ]
  },

  onLoad() {
    const date = new Date()
    const todayLabel = `${date.getMonth() + 1}月${date.getDate()}日`
    this.setData({ todayLabel })
  },

  onShow() {
    const currentUser = requireAuth()
    if (!currentUser) return
    const heroGreetingName = currentUser.name || currentUser.account || '同事'
    this.setData({
      currentUser,
      heroAvatar: heroGreetingName.slice(0, 1),
      heroGreetingName,
      heroRoleLabel: currentUser.roleLabel || '员工'
    })
    this.fetchWorkbenchSummary()
  },

  async fetchWorkbenchSummary() {
    this.setData({ loading: true })
    try {
      const summary = await getWorkbenchSummary()
      const hasOverdue = summary.overdueCount > 0
      const taskStore = hasOverdue
        ? (summary.overdueStores && summary.overdueStores[0]) || null
        : null
      const entries = [
        {
          icon: '/assets/icons/store-list.svg',
          title: '门店跟进',
          desc: hasOverdue ? `${summary.overdueCount} 家门店超期未巡` : '当前没有超期未巡门店',
          url: '/pages/store-list/store-list'
        },
        {
          icon: '/assets/icons/store-create.svg',
          title: '新建门店',
          desc: '录入信息并完成首照提交',
          url: '/pages/store-create/store-create'
        },
        {
          icon: '/assets/icons/store-map.svg',
          title: '地图巡店',
          desc: '按位置查看门店',
          url: '/pages/map/map'
        }
      ]
      this.setData({
        summary,
        boardBadgeText: hasOverdue ? '超期未巡' : '节奏正常',
        rhythmTitle: hasOverdue ? '巡店待处理' : '按计划推进',
        taskNoticeText: hasOverdue
          ? `${summary.overdueCount} 家门店超 7 天未巡店`
          : '当前暂无超期未巡门店',
        taskStore,
        entries,
        loading: false
      })
    } catch (error) {
      this.setData({ loading: false })
      wx.showToast({
        title: error.message || '首页数据加载失败',
        icon: 'none'
      })
    }
  },

  handleEntryTap(event) {
    const { url } = event.currentTarget.dataset
    wx.navigateTo({ url })
  },

  handleLogout() {
    getApp().clearCurrentUser()
    wx.redirectTo({
      url: '/pages/login/login'
    })
  },

  handleOpenStore(event) {
    const { id } = event.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/store-detail/store-detail?id=${id}`
    })
  }
})
