<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AdminNav from '../components/AdminNav.vue'
import { getAdminUsers, saveAdminUser } from '../services/api'

type EmployeeRecord = {
  id: number
  account: string
  name: string
  phone: string
  region: string
  role: string
  status: string
  storeCount: number
  visitCount: number
}

const keyword = ref('')
const employees = ref<EmployeeRecord[]>([])
const loading = ref(true)
const saving = ref(false)
const errorText = ref('')
const successText = ref('')
const showModal = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const form = ref({
  id: 0,
  account: '',
  password: '',
  name: '',
  phone: '',
  region: '',
  role: '普通员工',
  status: '启用'
})

const activeCount = computed(() => employees.value.filter((item) => item.status === '启用').length)
const managerCount = computed(() => employees.value.filter((item) => item.role === '代理管理员').length)
const totalStoreCount = computed(() => employees.value.reduce((sum, item) => sum + item.storeCount, 0))
const totalVisitCount = computed(() => employees.value.reduce((sum, item) => sum + item.visitCount, 0))

async function fetchEmployees() {
  loading.value = true
  errorText.value = ''

  try {
    const result = await getAdminUsers(keyword.value)
    employees.value = result.records
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '员工列表加载失败'
  } finally {
    loading.value = false
  }
}

function resetForm() {
  form.value = {
    id: 0,
    account: '',
    password: '',
    name: '',
    phone: '',
    region: '',
    role: '普通员工',
    status: '启用'
  }
}

function handleCreate() {
  formMode.value = 'create'
  resetForm()
  showModal.value = true
}

function handleEdit(item: EmployeeRecord) {
  formMode.value = 'edit'
  form.value = {
    id: item.id,
    account: item.account || '',
    password: '',
    name: item.name,
    phone: item.phone,
    region: item.region,
    role: item.role,
    status: item.status
  }
  showModal.value = true
}

function closeModal() {
  if (saving.value) return
  showModal.value = false
}

async function handleSubmit() {
  saving.value = true
  errorText.value = ''
  successText.value = ''

  try {
    const result = await saveAdminUser({
      id: formMode.value === 'edit' ? form.value.id : undefined,
      account: form.value.account,
      password: form.value.password,
      name: form.value.name,
      phone: form.value.phone,
      region: form.value.region,
      role: form.value.role,
      status: form.value.status
    })

    successText.value = result.created ? `已新增员工：${result.user.name}` : `已更新员工：${result.user.name}`
    showModal.value = false
    await fetchEmployees()
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '员工保存失败'
  } finally {
    saving.value = false
  }
}

watch(keyword, () => {
  fetchEmployees()
})

onMounted(() => {
  fetchEmployees()
})
</script>

<template>
  <main class="dashboard-screen">
    <AdminNav />

    <header class="dashboard-header">
      <div>
        <p class="eyebrow">核心业务页</p>
        <h1>员工管理</h1>
        <p class="intro">维护员工档案、负责区域和账号状态。</p>
      </div>
    </header>

    <section class="stats-grid">
      <article class="stats-card">
        <p class="stats-label">员工总数</p>
        <p class="stats-value">{{ employees.length }}</p>
        <p class="stats-desc">当前可见的全部员工档案</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">启用中</p>
        <p class="stats-value">{{ activeCount }}</p>
        <p class="stats-desc">可参与日常巡店的员工</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">代理管理员</p>
        <p class="stats-value">{{ managerCount }}</p>
        <p class="stats-desc">小程序端业务管理角色人数</p>
      </article>
      <article class="stats-card">
        <p class="stats-label">累计巡店次数</p>
        <p class="stats-value">{{ totalVisitCount }}</p>
        <p class="stats-desc">当前员工档案汇总的巡店量</p>
      </article>
    </section>

    <section class="panel-card">
      <div class="panel-toolbar">
        <input v-model="keyword" class="table-input" placeholder="按姓名、手机号或区域搜索" />
        <button class="table-button" type="button" @click="handleCreate">新增员工</button>
      </div>

      <p v-if="errorText" class="form-error">{{ errorText }}</p>
      <p v-if="successText" class="form-success">{{ successText }}</p>

      <div v-if="loading" class="status-card status-card-plain">正在加载员工列表...</div>
      <div v-else-if="errorText && !employees.length" class="status-card status-card-error status-card-plain">
        <p>{{ errorText }}</p>
        <button class="table-button" type="button" @click="fetchEmployees">重新加载</button>
      </div>

      <div v-else class="table-shell">
        <table class="data-table">
          <thead>
            <tr>
              <th>姓名</th>
              <th>账号</th>
              <th>手机号</th>
              <th>区域</th>
              <th>状态</th>
              <th>门店数</th>
              <th>巡店次数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in employees" :key="item.id">
              <td>
                <div class="table-primary">{{ item.name }}</div>
                <div class="table-secondary">{{ item.role }}</div>
              </td>
              <td>{{ item.account || '-' }}</td>
              <td>{{ item.phone }}</td>
              <td>{{ item.region }}</td>
              <td><span class="table-tag">{{ item.status }}</span></td>
              <td>{{ item.storeCount }}</td>
              <td>{{ item.visitCount }}</td>
              <td>
                <button class="table-link" type="button" @click="handleEdit(item)">编辑</button>
              </td>
            </tr>
            <tr v-if="employees.length === 0">
              <td colspan="8" class="table-empty">没有匹配到员工数据</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="showModal" class="modal-mask" @click.self="closeModal">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <p class="eyebrow">员工档案</p>
            <h2>{{ formMode === 'create' ? '新增员工' : '编辑员工' }}</h2>
          </div>
          <button class="modal-close" type="button" @click="closeModal">关闭</button>
        </div>

        <label class="field">
          <span>姓名</span>
          <input v-model="form.name" class="table-input" :disabled="saving" placeholder="请输入员工姓名" />
        </label>

        <label class="field">
          <span>账号</span>
          <input v-model="form.account" class="table-input" :disabled="saving" placeholder="请输入登录账号" />
        </label>

        <label class="field">
          <span>密码</span>
          <input
            v-model="form.password"
            class="table-input"
            :disabled="saving"
            type="password"
            :placeholder="formMode === 'create' ? '请输入至少 6 位密码' : '留空表示不修改密码'"
          />
        </label>

        <label class="field">
          <span>手机号</span>
          <input v-model="form.phone" class="table-input" :disabled="saving" placeholder="请输入手机号" />
        </label>

        <label class="field">
          <span>区域</span>
          <input v-model="form.region" class="table-input" :disabled="saving" placeholder="例如：广州天河" />
        </label>

        <label class="field">
          <span>角色</span>
          <select v-model="form.role" class="table-input" :disabled="saving">
            <option value="普通员工">普通员工</option>
            <option value="代理管理员">代理管理员</option>
          </select>
        </label>

        <label class="field">
          <span>状态</span>
          <select v-model="form.status" class="table-input" :disabled="saving">
            <option value="启用">启用</option>
            <option value="停用">停用</option>
          </select>
        </label>

        <div class="modal-actions">
          <button class="nav-chip nav-chip-secondary" type="button" :disabled="saving" @click="closeModal">取消</button>
          <button class="table-button" type="button" :disabled="saving" @click="handleSubmit">
            {{ saving ? '保存中...' : '确认保存' }}
          </button>
        </div>
      </div>
    </section>
  </main>
</template>
