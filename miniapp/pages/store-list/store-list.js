const { listStores } = require('../../services/api')
const { requireAuth } = require('../../utils/auth')

function buildStats(stores) {
  const total = stores.length
  const overdue = stores.filter((item) => item.patrolDays >= 7).length
  const normal = total - overdue
  return [
    { label: '门店总数', value: `${total}` },
    { label: '正常跟进', value: `${normal}` },
    { label: '超 7 天未巡', value: `${overdue}` }
  ]
}

Page({
  data: {
    keyword: '',
    stores: [],
    filteredStores: [],
    stats: buildStats([]),
    resultText: '共 0 家门店',
    loading: false
  },

  onLoad() {
    const currentUser = requireAuth()
    if (!currentUser) return
    this.fetchStores()
  },

  onShow() {
    const currentUser = requireAuth()
    if (!currentUser) return
    if (currentUser) {
      wx.setNavigationBarTitle({
        title: `${currentUser.roleLabel}门店`
      })
    }
  },

  async fetchStores(keyword = '') {
    this.setData({ loading: true })
    try {
      const stores = await listStores({ keyword })
      this.setData({
        stores,
        filteredStores: stores,
        stats: buildStats(stores),
        resultText: keyword ? `找到 ${stores.length} 家匹配门店` : `共 ${stores.length} 家门店`,
        loading: false
      })
    } catch (error) {
      this.setData({ loading: false })
      wx.showToast({
        title: error.message || '门店加载失败',
        icon: 'none'
      })
    }
  },

  handleKeywordInput(event) {
    const keyword = event.detail.value
    this.setData({ keyword })
    this.fetchStores(keyword)
  },

  handleCreateStore() {
    wx.navigateTo({
      url: '/pages/store-create/store-create'
    })
  },

  handleGoHome() {
    wx.redirectTo({
      url: '/pages/index/index'
    })
  },

  handleOpenMap() {
    wx.navigateTo({
      url: '/pages/map/map'
    })
  },

  handleOpenVisit(event) {
    const { id } = event.currentTarget.dataset || {}
    const targetStoreId = id || (this.data.filteredStores[0] && this.data.filteredStores[0].id) || 1
    wx.navigateTo({
      url: `/pages/visit-create/visit-create?storeId=${targetStoreId}`
    })
  },

  handleOpenDetail(event) {
    const { id } = event.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/store-detail/store-detail?id=${id}`
    })
  }
})
