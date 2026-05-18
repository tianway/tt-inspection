<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminNav from '../components/AdminNav.vue'
import { getAdminStoreDetail } from '../services/api'

const route = useRoute()
const router = useRouter()
const detail = ref<any | null>(null)
const loading = ref(true)
const errorText = ref('')

async function fetchDetail() {
  loading.value = true
  errorText.value = ''

  try {
    detail.value = await getAdminStoreDetail(Number(route.params.id))
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '门店详情加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchDetail()
})
</script>

<template>
  <main class="dashboard-screen">
    <AdminNav />

    <header class="dashboard-header detail-header">
      <div>
        <p class="eyebrow">门店详情</p>
        <h1>{{ detail?.name || '门店详情' }}</h1>
        <p class="intro">门店基础信息、巡店历史和移交记录。</p>
      </div>
      <button class="nav-chip nav-chip-secondary" type="button" @click="router.push('/stores')">返回门店列表</button>
    </header>

    <section v-if="loading" class="status-card">正在加载门店详情...</section>
    <section v-else-if="errorText" class="status-card status-card-error">
      <p>{{ errorText }}</p>
      <button class="table-button" type="button" @click="fetchDetail">重新加载</button>
    </section>

    <template v-else-if="detail">
      <section class="detail-grid">
        <article class="detail-card">
          <p class="setting-key">基础信息</p>
          <div class="detail-list">
            <p><strong>归属员工：</strong>{{ detail.ownerName }}</p>
            <p><strong>员工电话：</strong>{{ detail.ownerPhone }}</p>
            <p><strong>所属区域：</strong>{{ detail.ownerRegion }}</p>
            <p><strong>联系人：</strong>{{ detail.contactName }}</p>
            <p><strong>联系电话：</strong>{{ detail.phone }}</p>
            <p><strong>门店地址：</strong>{{ detail.address }}</p>
            <p><strong>开店时间：</strong>{{ detail.openedAt }}</p>
            <p><strong>最近巡店：</strong>{{ detail.lastVisitAt }}</p>
            <p><strong>未巡天数：</strong>{{ detail.patrolDays }} 天</p>
          </div>
        </article>

        <article class="detail-card">
          <p class="setting-key">首照与定位</p>
          <p class="setting-value detail-value">{{ detail.firstPhotoLabel }}</p>
          <p class="setting-desc">{{ detail.firstPhotoDesc }}</p>
          <div class="detail-list">
            <p><strong>纬度：</strong>{{ detail.latitude }}</p>
            <p><strong>经度：</strong>{{ detail.longitude }}</p>
          </div>
        </article>
      </section>

      <section class="panel-card">
        <div class="panel-toolbar">
          <div>
            <p class="eyebrow">巡店历史</p>
            <p class="intro">按时间倒序排列。</p>
          </div>
        </div>

        <div class="table-shell">
          <table class="data-table">
            <thead>
              <tr>
                <th>巡店时间</th>
                <th>照片数量</th>
                <th>备注</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in detail.visitRecords" :key="item.id">
                <td>{{ item.visitAt }}</td>
                <td>{{ item.photoCount }} 张</td>
                <td>{{ item.remark }}</td>
              </tr>
              <tr v-if="!detail.visitRecords?.length">
                <td colspan="3" class="table-empty">当前没有巡店记录</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel-card">
        <div class="panel-toolbar">
          <div>
            <p class="eyebrow">移交记录</p>
            <p class="intro">记录归属变更历史。</p>
          </div>
        </div>

        <div class="table-shell">
          <table class="data-table">
            <thead>
              <tr>
                <th>移交时间</th>
                <th>原员工</th>
                <th>目标员工</th>
                <th>操作人</th>
                <th>原因</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in detail.transferLogs" :key="item.id">
                <td>{{ item.transferredAt }}</td>
                <td>{{ item.fromUserName }}</td>
                <td>{{ item.targetUserName }}</td>
                <td>{{ item.operatedBy }}</td>
                <td>{{ item.reason }}</td>
              </tr>
              <tr v-if="!detail.transferLogs?.length">
                <td colspan="5" class="table-empty">当前没有移交记录</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </main>
</template>
