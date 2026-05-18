const { VISIT_PHOTO_SLOTS } = require('../../constants/mock-data')
const { normalizeSystemSettings, DEFAULT_SYSTEM_SETTINGS } = require('../../constants/system-settings')
const { getSystemSettings, createVisit, listStores } = require('../../services/api')
const { chooseAndUploadImages } = require('../../services/upload')
const { getCurrentLocation, formatLocationError } = require('../../services/location')
const { requireAuth } = require('../../utils/auth')

function getPhotoUrl(photo = {}) {
  return photo.url || photo.tempFilePath || ''
}

function getPreviewUrls(photos = []) {
  return photos.map(getPhotoUrl).filter(Boolean)
}

function markSelectedStores(stores = [], selectedStoreId = '') {
  return stores.map((item) => ({
    ...item,
    selected: String(item.id) === String(selectedStoreId || '')
  }))
}

function formatMarkedLocationText(latitude, longitude) {
  return `已标记位置：${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`
}

Page({
  data: {
    store: null,
    stores: [],
    storeRequiredText: '请先选择本次巡店门店',
    photoSlots: VISIT_PHOTO_SLOTS,
    selectedPhotos: [],
    location: {
      latitude: null,
      longitude: null,
      accuracy: 0,
      locationText: '待获取当前位置'
    },
    remark: '',
    rules: normalizeSystemSettings(DEFAULT_SYSTEM_SETTINGS),
    currentUser: null,
    previewVisible: false,
    previewUrls: [],
    previewIndex: 0,
    submitting: false
  },

  async onLoad(options) {
    const currentUser = requireAuth()
    if (!currentUser) return
    this.setData({ currentUser })
    await Promise.all([
      this.loadRules(),
      this.loadStores(options.storeId)
    ])
  },

  async loadRules() {
    try {
      const settings = await getSystemSettings()
      this.setData({
        rules: normalizeSystemSettings(settings)
      })
    } catch (error) {
      this.setData({
        rules: normalizeSystemSettings(DEFAULT_SYSTEM_SETTINGS)
      })
    }
  },

  async loadStores(storeId) {
    try {
      const stores = await listStores()
      const normalizedStoreId = String(storeId || '')
      const store = normalizedStoreId
        ? stores.find((item) => String(item.id) === normalizedStoreId) || null
        : null

      this.setData({
        stores: markSelectedStores(stores, store ? store.id : ''),
        store
      })

      wx.setNavigationBarTitle({
        title: store ? `${store.name}巡店` : '选择巡店门店'
      })
    } catch (error) {
      wx.showToast({
        title: error.message || '门店加载失败',
        icon: 'none'
      })
    }
  },

  handleSelectStore(event) {
    const { id } = event.currentTarget.dataset
    const store = this.data.stores.find((item) => String(item.id) === String(id)) || null
    this.setData({
      stores: markSelectedStores(this.data.stores, store ? store.id : ''),
      store,
      selectedPhotos: [],
      location: {
        latitude: null,
        longitude: null,
        accuracy: 0,
        locationText: '待获取当前位置'
      },
      remark: ''
    })
    if (store) {
      wx.setNavigationBarTitle({
        title: `${store.name}巡店`
      })
    }
  },

  async handleTogglePhoto(event) {
    const { label } = event.currentTarget.dataset
    try {
      wx.showLoading({ title: '上传中' })
      const remaining = Math.max(1, 9 - this.data.selectedPhotos.length)
      const photos = await chooseAndUploadImages({
        count: remaining,
        scene: 'visit'
      })
      const selectedPhotos = [
        ...this.data.selectedPhotos,
        ...photos.map((photo, index) => ({
          ...photo,
          label: photos.length === 1 ? label : `${label}${index + 1}`
        }))
      ]
      this.setData({ selectedPhotos })
      wx.showToast({
        title: '照片已上传',
        icon: 'success'
      })
    } catch (error) {
      wx.showToast({
        title: error.message || '照片上传失败',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
    }
  },

  handleRemovePhoto(event) {
    const { index } = event.currentTarget.dataset
    const selectedPhotos = this.data.selectedPhotos.filter((_, currentIndex) => currentIndex !== Number(index))
    this.setData({ selectedPhotos })
  },

  handlePreviewSelectedPhoto(event) {
    const { index } = event.currentTarget.dataset
    this.openPhotoPreview(this.data.selectedPhotos, index)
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

  async handleUseCurrentLocation() {
    try {
      wx.showLoading({ title: '定位中' })
      const location = await getCurrentLocation()
      this.updateMarkedLocation(location.latitude, location.longitude, {
        accuracy: location.accuracy
      })
      wx.showToast({
        title: '已更新定位',
        icon: 'success'
      })
    } catch (error) {
      wx.showToast({
        title: formatLocationError(error),
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
    }
  },

  updateMarkedLocation(latitude, longitude, extraData = {}) {
    const nextLatitude = Number(Number(latitude).toFixed(6))
    const nextLongitude = Number(Number(longitude).toFixed(6))
    this.setData({
      'location.latitude': nextLatitude,
      'location.longitude': nextLongitude,
      'location.locationText': formatMarkedLocationText(nextLatitude, nextLongitude),
      ...Object.keys(extraData).reduce((result, key) => {
        result[`location.${key}`] = extraData[key]
        return result
      }, {})
    })
  },

  handleLocationMapChange(event) {
    if (event.type !== 'end' || event.causedBy === 'update') return
    if (!this.data.location.latitude || !this.data.location.longitude) return

    const mapContext = wx.createMapContext('visitLocationMap', this)
    mapContext.getCenterLocation({
      success: (res) => {
        this.updateMarkedLocation(res.latitude, res.longitude)
      }
    })
  },

  handleRemarkInput(event) {
    this.setData({
      remark: event.detail.value
    })
  },

  async handleSubmit() {
    if (this.data.submitting) return
    if (!this.data.store) {
      wx.showToast({
        title: this.data.storeRequiredText,
        icon: 'none'
      })
      return
    }

    if (this.data.selectedPhotos.length < this.data.rules.minPhotoCount) {
      wx.showToast({
        title: `请至少选 ${this.data.rules.minPhotoCount} 张巡店照片`,
        icon: 'none'
      })
      return
    }

    if (!this.data.location.latitude || !this.data.location.longitude) {
      wx.showToast({
        title: '请先获取巡店现场定位',
        icon: 'none'
      })
      return
    }

    try {
      this.setData({ submitting: true })
      const currentUser = this.data.currentUser || requireAuth()
      if (!currentUser) return
      await createVisit({
        storeId: this.data.store ? this.data.store.id : null,
        visitorId: currentUser.id,
        visitorName: currentUser.name,
        visitorAccount: currentUser.account,
        selectedPhotos: this.data.selectedPhotos,
        latitude: this.data.location.latitude,
        longitude: this.data.location.longitude,
        accuracy: this.data.location.accuracy,
        locationText: this.data.location.locationText,
        remark: this.data.remark
      })

      wx.showToast({
        title: '巡店记录已提交',
        icon: 'success'
      })

      const storeId = this.data.store ? this.data.store.id : 1
      setTimeout(() => {
        wx.redirectTo({
          url: `/pages/store-detail/store-detail?id=${storeId}`
        })
      }, 350)
    } catch (error) {
      wx.showToast({
        title: error.message || '巡店提交失败',
        icon: 'none'
      })
    } finally {
      this.setData({ submitting: false })
    }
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
  }
})
