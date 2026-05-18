const {
  CREATE_STORE_SUGGESTED_PHOTOS
} = require('../../constants/mock-data')
const { normalizeSystemSettings, DEFAULT_SYSTEM_SETTINGS } = require('../../constants/system-settings')
const { getSystemSettings, checkDuplicateStore, createStore } = require('../../services/api')
const { chooseAndUploadImages } = require('../../services/upload')
const { getCurrentLocation, formatLocationError } = require('../../services/location')
const { requireAuth } = require('../../utils/auth')

function getPhotoUrl(photo = {}) {
  return photo.url || photo.tempFilePath || ''
}

function getPreviewUrls(photos = []) {
  return photos.map(getPhotoUrl).filter(Boolean)
}

function isValidPhone(phone = '') {
  return /^1[3-9]\d{9}$/.test(String(phone || '').trim())
}

function buildPhotoSlotItems(slots = [], uploadedPhotos = []) {
  return slots.map((label) => {
    const count = uploadedPhotos.filter((photo) => String(photo.label || '').startsWith(label)).length
    return {
      label,
      count,
      uploaded: count > 0
    }
  })
}

function formatMarkedLocationText(latitude, longitude) {
  return `已标记位置：${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`
}

Page({
  data: {
    form: {
      name: '',
      contactPhone: '',
      address: '',
      latitude: null,
      longitude: null,
      accuracy: 0,
      locationText: '待获取现场位置',
      remark: ''
    },
    locationMarkers: [],
    photoSlots: CREATE_STORE_SUGGESTED_PHOTOS,
    photoSlotItems: buildPhotoSlotItems(CREATE_STORE_SUGGESTED_PHOTOS, []),
    uploadedPhotos: [],
    duplicateStore: null,
    duplicateRadiusMeters: 50,
    duplicateCheckHasLocation: false,
    duplicateStatusText: '',
    duplicateChecking: false,
    rules: normalizeSystemSettings(DEFAULT_SYSTEM_SETTINGS),
    currentUser: null,
    previewVisible: false,
    previewUrls: [],
    previewIndex: 0,
    submitting: false
  },

  async onLoad() {
    const currentUser = requireAuth()
    if (!currentUser) return
    this.setData({ currentUser })
    await this.loadRules()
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

  handleInput(event) {
    const { field } = event.currentTarget.dataset
    const value = event.detail.value
    this.setData({
      [`form.${field}`]: value
    })
    if (field === 'name') {
      const hasStoreName = !!value.trim()
      this.setData({
        duplicateStore: null,
        duplicateChecking: hasStoreName,
        duplicateStatusText: hasStoreName ? '准备查重' : ''
      })
      this.scheduleDuplicateCheck()
    }
  },

  scheduleDuplicateCheck() {
    if (this.duplicateTimer) {
      clearTimeout(this.duplicateTimer)
    }

    this.duplicateTimer = setTimeout(() => {
      this.handleCheckDuplicate({ silent: true })
    }, 600)
  },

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
      'form.latitude': nextLatitude,
      'form.longitude': nextLongitude,
      'form.locationText': formatMarkedLocationText(nextLatitude, nextLongitude),
      locationMarkers: [],
      ...Object.keys(extraData).reduce((result, key) => {
        result[`form.${key}`] = extraData[key]
        return result
      }, {})
    })
    if (this.data.form.name.trim()) {
      this.scheduleDuplicateCheck()
    }
  },

  handleLocationMapChange(event) {
    if (event.type !== 'end' || event.causedBy === 'update') return
    if (!this.data.form.latitude || !this.data.form.longitude) return

    const mapContext = wx.createMapContext('storeLocationMap', this)
    mapContext.getCenterLocation({
      success: (res) => {
        this.updateMarkedLocation(res.latitude, res.longitude)
      }
    })
  },

  async handleAddPhoto(event) {
    const { label } = event.currentTarget.dataset
    try {
      wx.showLoading({ title: '上传中' })
      const remaining = Math.max(1, 9 - this.data.uploadedPhotos.length)
      const photos = await chooseAndUploadImages({
        count: remaining,
        scene: 'store-create'
      })
      const nextPhotos = [
        ...this.data.uploadedPhotos,
        ...photos.map((photo, index) => ({
          ...photo,
          label: photos.length === 1 ? label : `${label}${index + 1}`
        }))
      ]
      this.setData({
        uploadedPhotos: nextPhotos,
        photoSlotItems: buildPhotoSlotItems(this.data.photoSlots, nextPhotos)
      })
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
    const uploadedPhotos = this.data.uploadedPhotos.filter((_, currentIndex) => currentIndex !== Number(index))
    this.setData({
      uploadedPhotos,
      photoSlotItems: buildPhotoSlotItems(this.data.photoSlots, uploadedPhotos)
    })
  },

  handlePreviewUploadedPhoto(event) {
    const { index } = event.currentTarget.dataset
    this.openPhotoPreview(this.data.uploadedPhotos, index)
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

  async handleCheckDuplicate(options = {}) {
    const storeName = this.data.form.name.trim()
    if (!storeName) {
      this.setData({
        duplicateStore: null,
        duplicateChecking: false,
        duplicateStatusText: ''
      })
      return null
    }

    try {
      this.setData({
        duplicateChecking: true,
        duplicateStatusText: '查重中'
      })
      const hasLocation = !!(this.data.form.latitude && this.data.form.longitude)
      const result = await checkDuplicateStore({
        storeName,
        latitude: this.data.form.latitude,
        longitude: this.data.form.longitude,
        duplicateRadiusMeters: this.data.rules.duplicateRadiusMeters
      })
      const duplicateStore = result ? (result.duplicateStore || null) : null
      const duplicateRadiusMeters = result && result.duplicateRadiusMeters
        ? result.duplicateRadiusMeters
        : this.data.rules.duplicateRadiusMeters
      this.setData({
        duplicateStore,
        duplicateRadiusMeters,
        duplicateCheckHasLocation: hasLocation,
        duplicateChecking: false,
        duplicateStatusText: duplicateStore
          ? (hasLocation ? `发现 ${duplicateRadiusMeters} 米内疑似重复门店` : '发现同名门店，定位后按距离确认')
          : '未发现重复门店'
      })

      if (!options.silent) {
        wx.showToast({
          title: duplicateStore
            ? (hasLocation ? `发现${duplicateRadiusMeters}米内疑似重复门店` : '发现同名门店')
            : '未发现重复门店',
          icon: 'none'
        })
      }
      return result
    } catch (error) {
      this.setData({
        duplicateChecking: false,
        duplicateStatusText: '查重失败，可稍后重试'
      })
      if (!options.silent) {
        wx.showToast({
          title: error.message || '查重失败',
          icon: 'none'
        })
      }
      return null
    }
  },

  async handleSubmit() {
    if (this.data.submitting) return
    const currentUser = this.data.currentUser || requireAuth()
    if (!currentUser) return
    const { name, contactPhone } = this.data.form
    const { address, latitude, longitude, accuracy, remark } = this.data.form
    const { uploadedPhotos, duplicateStore } = this.data

    if (!name.trim() || !contactPhone.trim()) {
      wx.showToast({
        title: '请先填完店名和联系电话',
        icon: 'none'
      })
      return
    }

    if (!isValidPhone(contactPhone)) {
      wx.showToast({
        title: '请输入正确的联系人手机号',
        icon: 'none'
      })
      return
    }

    if (!latitude || !longitude) {
      wx.showToast({
        title: '请先获取现场定位',
        icon: 'none'
      })
      return
    }

    if (uploadedPhotos.length < this.data.rules.minPhotoCount) {
      wx.showToast({
        title: `请至少补 ${this.data.rules.minPhotoCount} 张首照`,
        icon: 'none'
      })
      return
    }

    await this.handleCheckDuplicate({ silent: true })
    if (this.data.duplicateStore || duplicateStore) {
      wx.showToast({
        title: '请先处理重复门店提醒',
        icon: 'none'
      })
      return
    }

    try {
      this.setData({ submitting: true })
      await createStore({
        name,
        ownerId: currentUser.id,
        ownerName: currentUser.name,
        ownerAccount: currentUser.account,
        contactPhone,
        address,
        latitude,
        longitude,
        accuracy,
        locationText: this.data.form.locationText,
        remark,
        uploadedPhotos
      })

      wx.showToast({
        title: '开店提交成功',
        icon: 'success'
      })

      setTimeout(() => {
        wx.redirectTo({
          url: '/pages/store-list/store-list'
        })
      }, 350)
    } catch (error) {
      wx.showToast({
        title: error.message || '开店提交失败',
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

  handleOpenVisit() {
    wx.navigateTo({
      url: '/pages/visit-create/visit-create'
    })
  },

  handleOpenMap() {
    wx.navigateTo({
      url: '/pages/map/map'
    })
  }
})
