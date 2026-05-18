const { DEFAULT_SYSTEM_SETTINGS } = require('../../constants/system-settings')
const { getMapStores, getSystemSettings } = require('../../services/api')
const { getCurrentLocation } = require('../../services/location')
const { requireAuth } = require('../../utils/auth')
const { FALLBACK_CENTER, normalizeMapViewSettings } = require('../../utils/map-settings')

function buildMarkers(stores) {
  return stores.map((store) => ({
    id: store.id,
    latitude: store.latitude,
    longitude: store.longitude,
    title: store.name,
    width: 32,
    height: 32,
    callout: {
      content: store.name,
      color: '#2f2418',
      bgColor: '#fff7ea',
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#d3b58a',
      padding: 8,
      display: 'BYCLICK'
    }
  }))
}

function withTimeout(promise, timeout = 1800) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve(null)
    }, timeout)

    promise
      .then((result) => {
        clearTimeout(timer)
        resolve(result)
      })
      .catch(() => {
        clearTimeout(timer)
        resolve(null)
      })
  })
}

Page({
  data: {
    latitude: FALLBACK_CENTER.latitude,
    longitude: FALLBACK_CENTER.longitude,
    scale: 11,
    markers: [],
    stores: [],
    activeStoreId: null,
    activeStoreName: '',
    activeStore: null,
    loading: true,
    mapRules: normalizeMapViewSettings(DEFAULT_SYSTEM_SETTINGS)
  },

  async onLoad() {
    const currentUser = requireAuth()
    if (!currentUser) return
    try {
      const [stores, settings, currentLocation] = await Promise.all([
        getMapStores(),
        getSystemSettings().catch(() => DEFAULT_SYSTEM_SETTINGS),
        withTimeout(getCurrentLocation())
      ])
      const mapRules = normalizeMapViewSettings(settings)
      const initialCenter = currentLocation || mapRules.center
      this.setData({
        stores,
        markers: buildMarkers(stores),
        activeStoreId: null,
        activeStoreName: '',
        activeStore: null,
        latitude: initialCenter.latitude,
        longitude: initialCenter.longitude,
        scale: currentLocation ? 14 : mapRules.scale,
        mapRules,
        loading: false
      })
    } catch (error) {
      this.setData({ loading: false })
      wx.showToast({
        title: error.message || '地图数据加载失败',
        icon: 'none'
      })
    }
  },

  syncActiveStore(storeId) {
    const activeStore = this.data.stores.find((item) => item.id === Number(storeId)) || null
    if (!activeStore) return
    this.setData({
      activeStoreId: activeStore.id,
      activeStoreName: activeStore.name,
      activeStore,
      latitude: activeStore.latitude,
      longitude: activeStore.longitude
    })
  },

  handleMarkerTap(event) {
    const markerId = event.detail.markerId
    this.syncActiveStore(markerId)
  },

  handleStoreTap(event) {
    const { id } = event.currentTarget.dataset
    this.syncActiveStore(id)
  },

  async handleLocateMe() {
    const location = await withTimeout(getCurrentLocation(), 3000)
    if (!location) {
      wx.showToast({
        title: '定位失败，请检查定位权限',
        icon: 'none'
      })
      return
    }

    this.setData({
      latitude: location.latitude,
      longitude: location.longitude,
      scale: 14
    })
  },

  handleOpenDetail() {
    const { activeStoreId } = this.data
    if (!activeStoreId) return
    wx.navigateTo({
      url: `/pages/store-detail/store-detail?id=${activeStoreId}`
    })
  },

  handleOpenVisit() {
    const { activeStoreId } = this.data
    wx.navigateTo({
      url: activeStoreId
        ? `/pages/visit-create/visit-create?storeId=${activeStoreId}`
        : '/pages/visit-create/visit-create'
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

  handleOpenCreateStore() {
    wx.navigateTo({
      url: '/pages/store-create/store-create'
    })
  }
})
