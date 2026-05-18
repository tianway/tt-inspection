<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import * as XLSX from 'xlsx'
import AdminNav from '../components/AdminNav.vue'
import { getAdminVisitDetail, getAdminVisits } from '../services/api'

type VisitRecord = {
  id: number
  visitedAt: string
  employeeName: string
  storeName: string
  photoCount: number
  remark: string
}

type VisitPhoto = {
  id?: string | number
  title?: string
  note?: string
  url?: string
  fileID?: string
  previewUrl?: string
}

const keyword = ref('')
const visits = ref<VisitRecord[]>([])
const loading = ref(true)
const detailLoading = ref(false)
const errorText = ref('')
const successText = ref('')
const showPhotoModal = ref(false)
const visitDetail = ref<any | null>(null)
const latestVisit = ref<VisitRecord | null>(null)
const imageLoadErrors = ref<Record<string, boolean>>({})
const totalPhotoCount = computed(() => visits.value.reduce((sum, item) => sum + item.photoCount, 0))
const uniqueStoreCount = computed(() => new Set(visits.value.map((item) => item.storeName)).size)
const uniqueEmployeeCount = computed(() => new Set(visits.value.map((item) => item.employeeName)).size)
const detailPhotos = computed<VisitPhoto[]>(() => Array.isArray(visitDetail.value?.photos) ? visitDetail.value.photos : [])

async function fetchVisits() {
  loading.value = true
  errorText.value = ''

  try {
    const result = await getAdminVisits(keyword.value)
    visits.value = result.records
    latestVisit.value = result.records[0] || null
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '巡店记录加载失败'
  } finally {
    loading.value = false
  }
}

async function handleOpenPhotos(visitId: number) {
  detailLoading.value = true
  errorText.value = ''

  try {
    visitDetail.value = await getAdminVisitDetail(visitId)
    imageLoadErrors.value = {}
    showPhotoModal.value = true
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '照片详情加载失败'
  } finally {
    detailLoading.value = false
  }
}

function closePhotoModal() {
  if (detailLoading.value) return
  showPhotoModal.value = false
}

function getPhotoKey(photo: VisitPhoto, index: number) {
  return String(photo.id || photo.fileID || photo.url || index)
}

function getPhotoTitle(photo: VisitPhoto, index: number) {
  return photo.title || `巡店照片${index + 1}`
}

function getPhotoUrl(photo: VisitPhoto) {
  return photo.previewUrl || photo.url || ''
}

function canRenderPhoto(photo: VisitPhoto, index: number) {
  const url = getPhotoUrl(photo)
  return Boolean(url && !imageLoadErrors.value[getPhotoKey(photo, index)])
}

function handleImageError(photo: VisitPhoto, index: number) {
  imageLoadErrors.value = {
    ...imageLoadErrors.value,
    [getPhotoKey(photo, index)]: true
  }
}

function handleOpenImage(photo: VisitPhoto) {
  const url = getPhotoUrl(photo)
  if (url) window.open(url, '_blank', 'noopener')
}

function handleExport() {
  if (!visits.value.length) {
    errorText.value = '当前没有可导出的巡店数据'
    successText.value = ''
    return
  }

  const rows = visits.value.map((item, index) => ({
    序号: index + 1,
    巡店时间: item.visitedAt,
    员工: item.employeeName,
    门店: item.storeName,
    照片数量: item.photoCount,
    备注: item.remark
  }))

  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.json_to_sheet(rows)
  worksheet['!cols'] = [
    { wch: 8 },
    { wch: 22 },
    { wch: 12 },
    { wch: 18 },
    { wch: 12 },
    { wch: 42 }
  ]

  XLSX.utils.book_append_sheet(workbook, worksheet, '巡店记录')
  XLSX.writeFile(workbook, `巡店记录导出-${new Date().toISOString().slice(0, 10)}.xlsx`)
  successText.value = `已导出 ${visits.value.length} 条巡店记录`
  errorText.value = ''
}

watch(keyword, () => {
  fetchVisits()
})

onMounted(() => {
  fetchVisits()
})
</script>

<template>
  <main class="dashboard-screen">
    <AdminNav />

    <header class="dashboard-header">
      <div>
        <p class="eyebrow">核心业务页</p>
        <h1>巡店记录</h1>
        <p class="intro">查看巡店记录、照片和备注。</p>
      </div>
    </header>

    <section class="stats-grid">
      <article class="stats-card">
        <p class="stats-label">记录总数</p>
        <p class="stats-value">{{ visits.length }}</p>
        <p class="stats-desc">当前筛选条件下的巡店次数</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">覆盖门店</p>
        <p class="stats-value">{{ uniqueStoreCount }}</p>
        <p class="stats-desc">本页记录涉及的门店数量</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">巡店员工</p>
        <p class="stats-value">{{ uniqueEmployeeCount }}</p>
        <p class="stats-desc">当前记录关联的员工人数</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">照片总数</p>
        <p class="stats-value">{{ totalPhotoCount }}</p>
        <p class="stats-desc">本页巡店照片的累计数量</p>
      </article>
    </section>

    <section class="panel-card">
      <div class="panel-toolbar">
        <div class="panel-toolbar-left">
          <input v-model="keyword" class="table-input" placeholder="按员工、门店或备注搜索" />
          <p class="panel-toolbar-text">可按员工、门店或备注快速筛选。</p>
        </div>
        <button class="table-button" type="button" @click="handleExport">导出巡店数据</button>
      </div>

      <p v-if="errorText" class="form-error">{{ errorText }}</p>
      <p v-if="successText" class="form-success">{{ successText }}</p>

      <div v-if="latestVisit" class="visit-quick-summary">
        <div>
          <p class="eyebrow">最新记录</p>
          <p class="visit-quick-title">{{ latestVisit.storeName }}</p>
          <p class="visit-quick-meta">{{ latestVisit.employeeName }} / {{ latestVisit.visitedAt }}</p>
        </div>
        <button class="nav-chip nav-chip-secondary" type="button" @click="handleOpenPhotos(latestVisit.id)">查看照片</button>
      </div>

      <div v-if="loading" class="status-card status-card-plain">正在加载巡店记录...</div>
      <div v-else-if="errorText && !visits.length" class="status-card status-card-error status-card-plain">
        <p>{{ errorText }}</p>
        <button class="table-button" type="button" @click="fetchVisits">重新加载</button>
      </div>

      <div v-else class="table-shell">
        <table class="data-table">
          <thead>
            <tr>
              <th>巡店时间</th>
              <th>员工</th>
              <th>门店</th>
              <th>照片数量</th>
              <th>备注</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in visits" :key="item.id">
              <td>
                <div class="table-primary">{{ item.visitedAt }}</div>
                <div class="table-secondary">照片 {{ item.photoCount }} 张</div>
              </td>
              <td>{{ item.employeeName }}</td>
              <td>{{ item.storeName }}</td>
              <td><span class="table-tag table-tag-soft">{{ item.photoCount }} 张</span></td>
              <td>{{ item.remark }}</td>
              <td>
                <button class="table-link" type="button" @click="handleOpenPhotos(item.id)">
                  {{ detailLoading && visitDetail?.id === item.id ? '加载中...' : '查看照片' }}
                </button>
              </td>
            </tr>
            <tr v-if="visits.length === 0">
              <td colspan="6" class="table-empty">没有匹配到巡店记录</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="showPhotoModal && visitDetail" class="modal-mask" @click.self="closePhotoModal">
      <div class="modal-card modal-card-wide">
        <div class="modal-header">
          <div>
            <p class="eyebrow">巡店照片</p>
            <h2>{{ visitDetail.storeName }}</h2>
            <p class="intro">{{ visitDetail.visitedAt }} / {{ visitDetail.employeeName }}</p>
          </div>
          <button class="modal-close" type="button" @click="closePhotoModal">关闭</button>
        </div>

        <p class="panel-tip">{{ visitDetail.remark }}</p>

        <div v-if="detailPhotos.length" class="photo-grid">
          <article v-for="(photo, index) in detailPhotos" :key="getPhotoKey(photo, index)" class="photo-card">
            <button
              v-if="canRenderPhoto(photo, index)"
              class="photo-preview-button"
              type="button"
              @click="handleOpenImage(photo)"
            >
              <img
                class="photo-preview-image"
                :src="getPhotoUrl(photo)"
                :alt="getPhotoTitle(photo, index)"
                loading="lazy"
                @error="handleImageError(photo, index)"
              />
            </button>
            <div v-else class="photo-placeholder">
              <span>图片暂不可预览</span>
            </div>
            <p class="photo-title">{{ getPhotoTitle(photo, index) }}</p>
            <p class="photo-note">{{ photo.note }}</p>
          </article>
        </div>
        <div v-else class="status-card status-card-plain">这条巡店记录暂无照片。</div>
      </div>
    </section>
  </main>
</template>
