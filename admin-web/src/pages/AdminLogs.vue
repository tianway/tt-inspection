<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AdminNav from '../components/AdminNav.vue'
import { getAdminOperationLogs } from '../services/api'

type OperationLog = {
  id: string
  type: string
  action: string
  module: string
  operator: string
  target: string
  detail: string
  operatedAt: string
}

const keyword = ref('')
const logs = ref<OperationLog[]>([])
const loading = ref(true)
const errorText = ref('')

const transferLogCount = computed(() => logs.value.filter((item) => item.type === '门店移交').length)
const operatorCount = computed(() => new Set(logs.value.map((item) => item.operator).filter(Boolean)).size)
const latestLog = computed(() => logs.value[0] || null)

async function fetchLogs() {
  loading.value = true
  errorText.value = ''

  try {
    const result = await getAdminOperationLogs(keyword.value)
    logs.value = result.records
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '操作日志加载失败'
  } finally {
    loading.value = false
  }
}

watch(keyword, () => {
  fetchLogs()
})

onMounted(() => {
  fetchLogs()
})
</script>

<template>
  <main class="dashboard-screen">
    <AdminNav />

    <header class="dashboard-header">
      <div>
        <p class="eyebrow">后台审计</p>
        <h1>操作日志</h1>
        <p class="intro">查看门店移交等后台关键操作记录。</p>
      </div>
    </header>

    <section class="stats-grid">
      <article class="stats-card">
        <p class="stats-label">日志总数</p>
        <p class="stats-value">{{ logs.length }}</p>
        <p class="stats-desc">当前筛选条件下的操作记录</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">移交日志</p>
        <p class="stats-value">{{ transferLogCount }}</p>
        <p class="stats-desc">门店负责人变更记录</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">操作人</p>
        <p class="stats-value">{{ operatorCount }}</p>
        <p class="stats-desc">涉及的后台操作账号</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">最新操作</p>
        <p class="stats-value">{{ latestLog ? latestLog.type : '-' }}</p>
        <p class="stats-desc">{{ latestLog ? latestLog.operatedAt : '暂无记录' }}</p>
      </article>
    </section>

    <section class="panel-card">
      <div class="panel-toolbar">
        <div class="panel-toolbar-left">
          <input v-model="keyword" class="table-input" placeholder="按类型、操作人、对象或详情搜索" />
          <p class="panel-toolbar-text">当前为只读审计视图，不会改动线上数据。</p>
        </div>
      </div>

      <p v-if="errorText" class="form-error">{{ errorText }}</p>

      <div v-if="loading" class="status-card status-card-plain">正在加载操作日志...</div>
      <div v-else-if="errorText && !logs.length" class="status-card status-card-error status-card-plain">
        <p>{{ errorText }}</p>
        <button class="table-button" type="button" @click="fetchLogs">重新加载</button>
      </div>

      <div v-else class="table-shell">
        <table class="data-table">
          <thead>
            <tr>
              <th>时间</th>
              <th>类型</th>
              <th>模块</th>
              <th>操作人</th>
              <th>对象</th>
              <th>详情</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in logs" :key="item.id">
              <td>
                <div class="table-primary">{{ item.operatedAt || '-' }}</div>
                <div class="table-secondary">{{ item.action }}</div>
              </td>
              <td><span class="table-tag table-tag-soft">{{ item.type }}</span></td>
              <td>{{ item.module || '-' }}</td>
              <td>{{ item.operator || '-' }}</td>
              <td>{{ item.target || '-' }}</td>
              <td>{{ item.detail || '-' }}</td>
            </tr>
            <tr v-if="logs.length === 0">
              <td colspan="6" class="table-empty">没有匹配到操作日志</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>
