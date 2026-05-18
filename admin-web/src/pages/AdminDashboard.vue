<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AdminNav from '../components/AdminNav.vue'
import { getAdminStores, getAdminVisits, getDashboardOverview } from '../services/api'
import { getAdminSession } from '../utils/auth'

type StoreRecord = {
  id: number
  name: string
  ownerName: string
  phone: string
  address: string
  status: string
  lastVisitAt: string
  patrolDays: number
}

const router = useRouter()
const overview = ref<{ label: string; value: string }[]>([])
const stores = ref<StoreRecord[]>([])
const visits = ref<any[]>([])
const loading = ref(true)
const errorText = ref('')
const currentUserName = computed(() => getAdminSession()?.user.name || '管理员')
const currentDateText = computed(() => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
})

const quickActions = [
  {
    title: '门店管理',
    desc: '门店列表',
    icon: '▣',
    path: '/stores'
  },
  {
    title: '门店移交',
    desc: '员工归属调整',
    icon: '⇄',
    path: '/stores?transfer=1'
  },
  {
    title: '员工管理',
    desc: '员工账号维护',
    icon: '○',
    path: '/employees'
  },
  {
    title: '巡店记录',
    desc: '记录与照片',
    icon: '▤',
    path: '/visits'
  },
  {
    title: '导出记录',
    desc: '导出巡店数据',
    icon: '↓',
    path: '/visits'
  },
  {
    title: '系统设置',
    desc: '规则配置',
    icon: '⚙',
    path: '/settings'
  }
]

const metricCards = computed(() => {
  const overviewMap = new Map(overview.value.map((item) => [item.label, item.value]))
  const overdueCount = stores.value.filter((item) => item.patrolDays > 7).length
  const completionRate = stores.value.length
    ? Math.round(((stores.value.length - overdueCount) / stores.value.length) * 100)
    : 0

  return [
    { label: '门店总数', value: overviewMap.get('门店总数') || '0', unit: '家' },
    { label: '员工总数', value: overviewMap.get('员工总数') || '0', unit: '人' },
    { label: '今日巡店次数', value: overviewMap.get('今日巡店次数') || String(visits.value.length), unit: '次' },
    { label: '巡店完成率', value: String(completionRate), unit: '%' }
  ]
})

const recentStores = computed(() => stores.value.slice(0, 4))

function handleOpen(path: string) {
  if (!path) return
  router.push(path)
}

function handleTransferStore(storeId: number) {
  router.push(`/stores?transferStoreId=${storeId}`)
}

onMounted(async () => {
  loading.value = true
  errorText.value = ''

  try {
    const [overviewResult, storeResult, visitResult] = await Promise.all([
      getDashboardOverview(),
      getAdminStores(''),
      getAdminVisits('')
    ])
    overview.value = overviewResult
    stores.value = storeResult.records
    visits.value = visitResult.records
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '总览加载失败'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="dashboard-screen">
    <AdminNav />

    <section v-if="loading" class="status-card">正在加载后台总览...</section>
    <section v-else-if="errorText" class="status-card status-card-error">
      <p>{{ errorText }}</p>
      <button class="table-button" type="button" @click="router.go(0)">重新加载</button>
    </section>

    <template v-else>
      <section class="dashboard-commandbar">
        <div>
          <p class="eyebrow">TT巡店后台</p>
          <p class="command-title">欢迎回来，{{ currentUserName }}</p>
          <p class="command-meta">门店、员工和巡店数据总览。</p>
        </div>
        <div class="command-actions">
          <span class="command-date">{{ currentDateText }}</span>
          <button class="table-button" type="button" @click="handleOpen('/visits')">导出数据</button>
        </div>
      </section>

      <section class="dashboard-focus-row">
        <section class="overview-panel">
          <div class="panel-toolbar panel-toolbar-compact">
            <div>
              <p class="eyebrow">今日数据</p>
              <p class="intro">关键指标实时汇总。</p>
            </div>
          </div>

          <div class="overview-grid">
            <article v-for="item in metricCards" :key="item.label" class="overview-card">
              <p class="overview-label">{{ item.label }}</p>
              <div class="overview-number-line">
                <span class="overview-value">{{ item.value }}</span>
                <span class="overview-unit">{{ item.unit }}</span>
              </div>
            </article>
          </div>
        </section>

        <section class="quick-panel">
          <p class="quick-panel-title">快捷操作</p>
          <div class="quick-action-grid">
            <button v-for="item in quickActions" :key="item.title" class="quick-action" type="button" @click="handleOpen(item.path)">
              <span>{{ item.icon }}</span>
              <div>
                <strong>{{ item.title }}</strong>
                <small>{{ item.desc }}</small>
              </div>
            </button>
          </div>
        </section>
      </section>

      <section class="panel-card dashboard-table-card">
        <div class="panel-toolbar">
          <div>
            <p class="eyebrow">门店概览（最新）</p>
            <p class="intro">按最近巡店状态展示重点门店。</p>
          </div>
          <button class="table-link" type="button" @click="handleOpen('/stores')">查看全部</button>
        </div>

        <div class="table-shell table-shell-compact">
          <table class="data-table dashboard-table">
            <thead>
              <tr>
                <th>门店名称</th>
                <th>负责人</th>
                <th>联系电话</th>
                <th>门店地址</th>
                <th>状态</th>
                <th>最近巡店时间</th>
                <th>未巡天数</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in recentStores" :key="item.id">
                <td class="table-primary">{{ item.name }}</td>
                <td>{{ item.ownerName }}</td>
                <td>{{ item.phone }}</td>
                <td>{{ item.address }}</td>
                <td><span class="table-tag" :class="{ 'table-tag-danger': item.patrolDays > 7 }">{{ item.status }}</span></td>
                <td>{{ item.lastVisitAt }}</td>
                <td>{{ item.patrolDays > 1 ? item.patrolDays + '天' : '----' }}</td>
                <td>
                  <button class="table-link" type="button" @click="handleOpen(`/stores/${item.id}`)">查看详情</button>
                  <button class="table-link" type="button" @click="handleTransferStore(item.id)">移交</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </main>
</template>
