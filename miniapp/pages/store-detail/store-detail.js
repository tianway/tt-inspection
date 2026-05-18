const { getStoreDetail } = require('../../services/api')
const { requireAuth } = require('../../utils/auth')

function getPhotoUrl(photo = {}) {
  return photo.url || photo.tempFilePath || ''
}

function getPreviewUrls(photos = []) {
  return photos.map(getPhotoUrl).filter(Boolean)
}

Page({
  data: {
    store: null,
    loading: true,
    previewVisible: false,
    previewUrls: [],
    previewIndex: 0
  },

  async onLoad(options) {
    const currentUser = requireAuth()
    if (!currentUser) return
    try {
      const store = await getStoreDetail(options.id || 1)
      this.setData({
        store,
        loading: false
      })
      if (store) {
        wx.setNavigationBarTitle({
          title: store.name
        })
      }
    } catch (error) {
      this.setData({ loading: false })
      wx.showToast({
        title: error.message || '门店详情加载失败',
        icon: 'none'
      })
    }
  },

  handleCreateVisit() {
    const { store } = this.data
    if (!store) return
    wx.navigateTo({
      url: `/pages/visit-create/visit-create?storeId=${store.id}`
    })
  },

  handleGoHome() {
    wx.redirectTo({
      url: '/pages/index/index'
    })
  },

  handleOpenStoreList() {
    wx.navigateTo({
      url: '/pages/store-list/store-list'
    })
  },

  handleOpenMap() {
    wx.navigateTo({
      url: '/pages/map/map'
    })
  },

  handleCreateStore() {
    wx.navigateTo({
      url: '/pages/store-create/store-create'
    })
  },

  handlePreviewFirstPhoto(event) {
    const { index } = event.currentTarget.dataset
    const photos = (this.data.store && this.data.store.firstPhotos) || []
    this.openPhotoPreview(photos, index)
  },

  handlePreviewVisitPhoto(event) {
    const { recordIndex, photoIndex } = event.currentTarget.dataset
    const records = (this.data.store && this.data.store.visitRecords) || []
    const record = records[Number(recordIndex)] || null
    const photos = record && Array.isArray(record.photos) ? record.photos : []
    this.openPhotoPreview(photos, photoIndex)
  },

  openPhotoPreview(photos = [], index = 0) {
    const previewUrls = getPreviewUrls(photos)
    if (!previewUrls.length) {
      wx.showToast({
        title: '暂无可查看照片',
        icon: 'none'
      })
      return
    }
    this.setData({
      previewVisible: true,
      previewUrls,
      previewIndex: Math.min(Math.max(Number(index) || 0, 0), previewUrls.length - 1)
    })
  },

  handlePreviewChange(event) {
    this.setData({
      previewIndex: event.detail.current || 0
    })
  },

  handleClosePreview() {
    this.setData({
      previewVisible: false,
      previewUrls: [],
      previewIndex: 0
    })
  },

  handlePreviewNoop() {},

  handleReload() {
    const { store } = this.data
    const targetId = store ? store.id : 1
    this.setData({ loading: true })
    this.onLoad({ id: targetId })
  }
})
