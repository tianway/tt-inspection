<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminNav from '../components/AdminNav.vue'
import {
  checkAdminStoreDeleteRisk,
  getAdminStores,
  getAdminUsers,
  saveAdminStore,
  transferAdminStores,
  updateAdminStoreStatus
} from '../services/api'

type StoreRecord = {
  id: number
  ownerId: number
  name: string
  ownerName: string
  contactName: string
  phone: string
  openedAt: string
  lastVisitAt: string
  status: string
}

type EmployeeRecord = {
  id: number
  name: string
  phone: string
  region: string
}

const router = useRouter()
const route = useRoute()
const keyword = ref('')
const stores = ref<StoreRecord[]>([])
const employees = ref<EmployeeRecord[]>([])
const selectedStoreIds = ref<number[]>([])
const loading = ref(true)
const employeeLoading = ref(true)
const transferLoading = ref(false)
const storeSaving = ref(false)
const statusSaving = ref(false)
const deleteCheckLoading = ref(false)
const errorText = ref('')
const successText = ref('')
const showTransferModal = ref(false)
const showStoreModal = ref(false)
const showStatusModal = ref(false)
const showDeleteCheckModal = ref(false)
const transferForm = ref({
  fromUserId: '',
  targetUserId: '',
  reason: ''
})
const statusForm = ref({
  id: 0,
  name: '',
  status: '',
  reason: ''
})
const storeForm = ref({
  id: 0,
  name: '',
  contactName: '',
  phone: '',
  address: '',
  status: ''
})
const deleteCheckResult = ref<{
  store?: StoreRecord
  canDelete: boolean
  blockers: string[]
  recommendation: string
} | null>(null)

const allSelected = computed(() => {
  return !!stores.value.length && selectedStoreIds.value.length === stores.value.length
})

const selectedCount = computed(() => selectedStoreIds.value.length)
const selectedStores = computed(() => stores.value.filter((item) => selectedStoreIds.value.includes(item.id)))

async function fetchStores() {
  loading.value = true
  errorText.value = ''

  try {
    const result = await getAdminStores(keyword.value)
    stores.value = result.records
    selectedStoreIds.value = selectedStoreIds.value.filter((id) => stores.value.some((item) => item.id === id))
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '门店列表加载失败'
  } finally {
    loading.value = false
  }
}

async function fetchEmployees() {
  employeeLoading.value = true

  try {
    const result = await getAdminUsers('')
    employees.value = result.records
  } finally {
    employeeLoading.value = false
  }
}

function toggleAll(event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  selectedStoreIds.value = checked ? stores.value.map((item) => item.id) : []
}

function toggleSingle(storeId: number, event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  if (checked) {
    selectedStoreIds.value = Array.from(new Set([...selectedStoreIds.value, storeId]))
    return
  }

  selectedStoreIds.value = selectedStoreIds.value.filter((id) => id !== storeId)
}

function handleOpenDetail(storeId: number) {
  router.push(`/stores/${storeId}`)
}

function handleEditStore(item: StoreRecord) {
  errorText.value = ''
  successText.value = ''
  storeForm.value = {
    id: item.id,
    name: item.name,
    contactName: item.contactName,
    phone: item.phone,
    address: item.address,
    status: item.status
  }
  showStoreModal.value = true
}

function handleOpenTransfer() {
  if (!selectedStoreIds.value.length) {
    successText.value = ''
    errorText.value = '请先勾选要移交的门店'
    return
  }

  const selectedStores = stores.value.filter((item) => selectedStoreIds.value.includes(item.id))
  const ownerIds = Array.from(new Set(selectedStores.map((item) => item.ownerId)))
  if (ownerIds.length !== 1) {
    successText.value = ''
    errorText.value = '一次只能移交同一名员工名下的门店'
    return
  }

  transferForm.value = {
    fromUserId: String(ownerIds[0]),
    targetUserId: '',
    reason: ''
  }
  showTransferModal.value = true
}

function handleOpenSingleTransfer(item: StoreRecord) {
  selectedStoreIds.value = [item.id]
  handleOpenTransfer()
}

function getNextStoreStatus(item: StoreRecord) {
  return item.status === '已停用' ? '正常跟进' : '已停用'
}

function handleOpenStatusModal(item: StoreRecord) {
  errorText.value = ''
  successText.value = ''
  statusForm.value = {
    id: item.id,
    name: item.name,
    status: getNextStoreStatus(item),
    reason: ''
  }
  showStatusModal.value = true
}

async function handleOpenDeleteCheck(item: StoreRecord) {
  deleteCheckLoading.value = true
  errorText.value = ''
  successText.value = ''

  try {
    deleteCheckResult.value = await checkAdminStoreDeleteRisk(item.id)
    showDeleteCheckModal.value = true
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '删除风险检查失败'
  } finally {
    deleteCheckLoading.value = false
  }
}

function handleRouteTransfer() {
  const transferStoreId = Number(route.query.transferStoreId)
  if (Number.isFinite(transferStoreId) && transferStoreId > 0) {
    const matched = stores.value.find((item) => item.id === transferStoreId)
    if (!matched) {
      errorText.value = '未找到要移交的门店，请重新选择'
      return
    }

    selectedStoreIds.value = [matched.id]
    handleOpenTransfer()
    return
  }

  if (route.query.transfer === '1') {
    errorText.value = '请先勾选要移交的门店'
  }
}

function closeTransferModal() {
  if (transferLoading.value) return
  showTransferModal.value = false
}

function closeStoreModal() {
  if (storeSaving.value) return
  showStoreModal.value = false
}

function closeStatusModal() {
  if (statusSaving.value) return
  showStatusModal.value = false
}

function closeDeleteCheckModal() {
  if (deleteCheckLoading.value) return
  showDeleteCheckModal.value = false
}

async function handleSubmitStore() {
  storeSaving.value = true
  errorText.value = ''
  successText.value = ''

  try {
    const result = await saveAdminStore(storeForm.value)
    successText.value = `已更新门店：${result.store.name}`
    showStoreModal.value = false
    await fetchStores()
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '门店保存失败'
  } finally {
    storeSaving.value = false
  }
}

async function handleSubmitStatus() {
  statusSaving.value = true
  errorText.value = ''
  successText.value = ''

  try {
    const result = await updateAdminStoreStatus({
      id: statusForm.value.id,
      status: statusForm.value.status,
      reason: statusForm.value.reason,
      operatedBy: '系统管理员'
    })
    successText.value = `${result.store.name} 已${statusForm.value.status === '已停用' ? '停用' : '启用'}`
    showStatusModal.value = false
    await fetchStores()
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '门店状态更新失败'
  } finally {
    statusSaving.value = false
  }
}

async function handleSubmitTransfer() {
  transferLoading.value = true
  errorText.value = ''
  successText.value = ''

  try {
    const result = await transferAdminStores({
      storeIds: selectedStoreIds.value,
      fromUserId: Number(transferForm.value.fromUserId),
      targetUserId: Number(transferForm.value.targetUserId),
      reason: transferForm.value.reason,
      operatedBy: '系统管理员'
    })

    successText.value = `已将 ${result.transferredCount} 家门店从${result.fromUser.name}移交给${result.targetUser.name}`
    selectedStoreIds.value = []
    showTransferModal.value = false
    await Promise.all([fetchStores(), fetchEmployees()])
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '门店移交失败'
  } finally {
    transferLoading.value = false
  }
}

watch(keyword, () => {
  fetchStores()
})

onMounted(() => {
  Promise.all([fetchStores(), fetchEmployees()]).then(() => {
    handleRouteTransfer()
  })
})
</script>

<template>
  <main class="dashboard-screen">
    <AdminNav />

    <header class="dashboard-header">
      <div>
        <p class="eyebrow">核心业务页</p>
        <h1>门店管理</h1>
        <p class="intro">管理门店归属、巡店状态和批量移交。</p>
      </div>
    </header>

    <section class="panel-card">
      <div class="panel-toolbar">
        <div class="panel-toolbar-left">
          <input v-model="keyword" class="table-input" placeholder="按门店名、员工或联系人搜索" />
          <p class="panel-toolbar-text">一次只能移交同一名员工名下的门店。</p>
        </div>
        <button class="table-button" type="button" @click="handleOpenTransfer">门店移交</button>
      </div>

      <p v-if="errorText" class="form-error">{{ errorText }}</p>
      <p v-if="successText" class="form-success">{{ successText }}</p>
      <p class="panel-tip">当前已选 {{ selectedCount }} 家门店</p>

      <div v-if="selectedStores.length" class="selection-summary">
        <div v-for="item in selectedStores" :key="item.id" class="selection-pill">{{ item.name }}</div>
      </div>

      <div v-if="loading" class="status-card status-card-plain">正在加载门店列表...</div>
      <div v-else-if="errorText && !stores.length" class="status-card status-card-error status-card-plain">
        <p>{{ errorText }}</p>
        <button class="table-button" type="button" @click="fetchStores">重新加载</button>
      </div>

      <div v-else class="table-shell">
        <table class="data-table">
          <thead>
            <tr>
              <th>
                <input type="checkbox" :checked="allSelected" @change="toggleAll" />
              </th>
              <th>门店名称</th>
              <th>归属员工</th>
              <th>联系人</th>
              <th>电话</th>
              <th>开店时间</th>
              <th>最近巡店</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in stores" :key="item.id">
              <td>
                <input
                  type="checkbox"
                  :checked="selectedStoreIds.includes(item.id)"
                  @change="toggleSingle(item.id, $event)"
                />
              </td>
              <td>{{ item.name }}</td>
              <td>{{ item.ownerName }}</td>
              <td>{{ item.contactName }}</td>
              <td>{{ item.phone }}</td>
              <td>{{ item.openedAt }}</td>
              <td>{{ item.lastVisitAt }}</td>
              <td><span class="table-tag">{{ item.status }}</span></td>
              <td>
                <div class="table-action-row">
                  <button class="table-link" type="button" @click="handleOpenDetail(item.id)">查看详情</button>
                  <button class="table-link" type="button" @click="handleEditStore(item)">编辑</button>
                  <button class="table-link" type="button" @click="handleOpenStatusModal(item)">
                    {{ item.status === '已停用' ? '启用' : '停用' }}
                  </button>
                  <button class="table-link" type="button" :disabled="deleteCheckLoading" @click="handleOpenDeleteCheck(item)">
                    删除检查
                  </button>
                  <button class="table-link" type="button" @click="handleOpenSingleTransfer(item)">移交</button>
                </div>
              </td>
            </tr>
            <tr v-if="stores.length === 0">
              <td colspan="9" class="table-empty">没有匹配到门店数据</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="showDeleteCheckModal && deleteCheckResult" class="modal-mask" @click.self="closeDeleteCheckModal">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <p class="eyebrow">风险检查</p>
            <h2>门店删除检查</h2>
          </div>
          <button class="modal-close" type="button" @click="closeDeleteCheckModal">关闭</button>
        </div>

        <label class="field">
          <span>门店</span>
          <input class="table-input" :value="deleteCheckResult.store?.name || ''" disabled />
        </label>

        <div class="status-card status-card-plain">
          <p>{{ deleteCheckResult.recommendation }}</p>
          <ul v-if="deleteCheckResult.blockers.length" class="risk-list">
            <li v-for="item in deleteCheckResult.blockers" :key="item">{{ item }}</li>
          </ul>
        </div>

        <div class="modal-actions">
          <button class="table-button" type="button" @click="closeDeleteCheckModal">知道了</button>
        </div>
      </div>
    </section>

    <section v-if="showStoreModal" class="modal-mask" @click.self="closeStoreModal">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <p class="eyebrow">门店档案</p>
            <h2>编辑门店</h2>
          </div>
          <button class="modal-close" type="button" @click="closeStoreModal">关闭</button>
        </div>

        <label class="field">
          <span>门店名称</span>
          <input v-model="storeForm.name" class="table-input" :disabled="storeSaving" placeholder="请输入门店名称" />
        </label>

        <label class="field">
          <span>联系人</span>
          <input v-model="storeForm.contactName" class="table-input" :disabled="storeSaving" placeholder="请输入联系人" />
        </label>

        <label class="field">
          <span>联系电话</span>
          <input v-model="storeForm.phone" class="table-input" :disabled="storeSaving" placeholder="请输入联系电话" />
        </label>

        <label class="field">
          <span>门店地址</span>
          <input v-model="storeForm.address" class="table-input" :disabled="storeSaving" placeholder="请输入门店地址" />
        </label>

        <label class="field">
          <span>门店状态</span>
          <select v-model="storeForm.status" class="table-input" :disabled="storeSaving">
            <option value="正常跟进">正常跟进</option>
            <option value="需要复巡">需要复巡</option>
            <option value="超 7 天未巡">超 7 天未巡</option>
            <option value="已停用">已停用</option>
          </select>
        </label>

        <div class="modal-actions">
          <button class="nav-chip nav-chip-secondary" type="button" :disabled="storeSaving" @click="closeStoreModal">取消</button>
          <button class="table-button" type="button" :disabled="storeSaving" @click="handleSubmitStore">
            {{ storeSaving ? '保存中...' : '确认保存' }}
          </button>
        </div>
      </div>
    </section>

    <section v-if="showStatusModal" class="modal-mask" @click.self="closeStatusModal">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <p class="eyebrow">状态变更</p>
            <h2>{{ statusForm.status === '已停用' ? '停用门店' : '启用门店' }}</h2>
          </div>
          <button class="modal-close" type="button" @click="closeStatusModal">关闭</button>
        </div>

        <p class="panel-tip">
          {{ statusForm.status === '已停用'
            ? '停用后，小程序门店列表和地图不再展示该门店，也不能继续提交巡店。'
            : '启用后，小程序门店列表和地图会重新展示该门店。' }}
        </p>

        <label class="field">
          <span>门店</span>
          <input class="table-input" :value="statusForm.name" disabled />
        </label>

        <label class="field">
          <span>原因</span>
          <textarea
            v-model="statusForm.reason"
            class="setting-textarea"
            :disabled="statusSaving"
            placeholder="例如：闭店、暂停合作、误停用恢复"
          />
        </label>

        <div class="modal-actions">
          <button class="nav-chip nav-chip-secondary" type="button" :disabled="statusSaving" @click="closeStatusModal">
            取消
          </button>
          <button class="table-button" type="button" :disabled="statusSaving" @click="handleSubmitStatus">
            {{ statusSaving ? '处理中...' : '确认' }}
          </button>
        </div>
      </div>
    </section>

    <section v-if="showTransferModal" class="modal-mask" @click.self="closeTransferModal">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <p class="eyebrow">批量移交</p>
            <h2>门店移交</h2>
          </div>
          <button class="modal-close" type="button" @click="closeTransferModal">关闭</button>
        </div>

        <label class="field">
          <span>原员工</span>
          <select v-model="transferForm.fromUserId" class="table-input" :disabled="transferLoading || employeeLoading">
            <option value="">请选择原员工</option>
            <option v-for="item in employees" :key="item.id" :value="String(item.id)">
              {{ item.name }} / {{ item.region }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>目标员工</span>
          <select v-model="transferForm.targetUserId" class="table-input" :disabled="transferLoading || employeeLoading">
            <option value="">请选择目标员工</option>
            <option
              v-for="item in employees.filter((user) => String(user.id) !== transferForm.fromUserId)"
              :key="item.id"
              :value="String(item.id)"
            >
              {{ item.name }} / {{ item.region }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>移交原因</span>
          <textarea
            v-model="transferForm.reason"
            class="setting-textarea"
            :disabled="transferLoading"
            placeholder="例如：区域调整、人员离职、工作交接"
          />
        </label>

        <div class="modal-actions">
          <button class="nav-chip nav-chip-secondary" type="button" :disabled="transferLoading" @click="closeTransferModal">
            取消
          </button>
          <button class="table-button" type="button" :disabled="transferLoading" @click="handleSubmitTransfer">
            {{ transferLoading ? '移交中...' : '确认移交' }}
          </button>
        </div>
      </div>
    </section>
  </main>
</template>
