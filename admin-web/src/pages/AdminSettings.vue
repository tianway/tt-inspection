<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AdminNav from '../components/AdminNav.vue'
import { getAdminSettings, updateAdminSettings, updateAdminPassword } from '../services/api'
import { clearAdminSession, getAdminSession } from '../utils/auth'

const router = useRouter()
const settings = ref<any[]>([])
const loading = ref(true)
const saving = ref(false)
const passwordSaving = ref(false)
const errorText = ref('')
const successText = ref('')
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

function isVisibleSetting(item: any) {
  return !String(item?.key || '').startsWith('cleanup_')
}

const groupedSettings = computed(() => {
  const groups = {
    开店规则: [] as any[],
    巡店规则: [] as any[],
    地图设置: [] as any[],
    其他设置: [] as any[]
  }

  settings.value.forEach((item) => {
    if (item.key.includes('开店')) {
      groups.开店规则.push(item)
    } else if (item.key.includes('巡店') || item.key.includes('照片')) {
      groups.巡店规则.push(item)
    } else if (item.key.includes('地图')) {
      groups.地图设置.push(item)
    } else {
      groups.其他设置.push(item)
    }
  })

  return Object.entries(groups).filter(([, list]) => list.length)
})

async function fetchSettings() {
  loading.value = true
  errorText.value = ''

  try {
    const result = await getAdminSettings()
    settings.value = result.filter(isVisibleSetting)
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '系统设置加载失败'
  } finally {
    loading.value = false
  }
}

async function handleSave() {
  saving.value = true
  errorText.value = ''
  successText.value = ''

  try {
    const result = await updateAdminSettings(settings.value)
    settings.value = result.settings
    successText.value = `已保存 ${result.updatedCount} 项设置`
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '保存失败，请稍后重试'
  } finally {
    saving.value = false
  }
}

async function handlePasswordSave() {
  passwordSaving.value = true
  errorText.value = ''
  successText.value = ''

  try {
    await updateAdminPassword({
      account: getAdminSession()?.user.account || 'admin',
      oldPassword: passwordForm.value.oldPassword,
      newPassword: passwordForm.value.newPassword,
      confirmPassword: passwordForm.value.confirmPassword
    })
    passwordForm.value = {
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
    clearAdminSession()
    successText.value = '密码已修改，请重新登录'
    window.setTimeout(() => {
      router.replace('/')
    }, 500)
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '密码修改失败'
  } finally {
    passwordSaving.value = false
  }
}

onMounted(async () => {
  fetchSettings()
})
</script>

<template>
  <main class="dashboard-screen">
    <AdminNav />

    <header class="dashboard-header">
      <div>
        <p class="eyebrow">后台配置</p>
        <h1>系统设置</h1>
        <p class="intro">维护开店、巡店和地图相关规则。</p>
      </div>
    </header>

    <section v-if="loading" class="status-card">正在加载系统设置...</section>
    <section v-else-if="errorText && !settings.length" class="status-card status-card-error">
      <p>{{ errorText }}</p>
      <button class="table-button" type="button" @click="fetchSettings">重新加载</button>
    </section>

    <section v-else class="panel-card">
      <div class="panel-toolbar">
        <div>
          <p class="eyebrow">当前账号</p>
          <p class="intro">后台系统管理员可在这里修改自己的登录密码。</p>
        </div>
      </div>

      <div class="settings-group-stack">
        <section class="settings-group-card">
          <div class="settings-list">
            <article class="setting-row">
              <p class="setting-key">原密码</p>
              <input v-model="passwordForm.oldPassword" class="setting-input" type="password" :disabled="passwordSaving" />
            </article>
            <article class="setting-row">
              <p class="setting-key">新密码</p>
              <input v-model="passwordForm.newPassword" class="setting-input" type="password" :disabled="passwordSaving" placeholder="至少 6 位" />
            </article>
            <article class="setting-row">
              <p class="setting-key">确认密码</p>
              <input v-model="passwordForm.confirmPassword" class="setting-input" type="password" :disabled="passwordSaving" />
            </article>
          </div>
          <div class="modal-actions">
            <button class="table-button" :disabled="passwordSaving" type="button" @click="handlePasswordSave">
              {{ passwordSaving ? '修改中...' : '修改密码' }}
            </button>
          </div>
        </section>
      </div>

      <p v-if="errorText" class="form-error">{{ errorText }}</p>
      <p v-if="successText" class="form-success">{{ successText }}</p>

    </section>

    <section v-if="!loading && settings.length" class="panel-card">
      <div class="panel-toolbar">
        <div>
          <p class="eyebrow">规则项维护</p>
          <p class="intro">修改后点击保存设置生效。</p>
        </div>
        <button class="table-button" :disabled="saving" type="button" @click="handleSave">
          {{ saving ? '保存中...' : '保存设置' }}
        </button>
      </div>

      <div class="settings-group-stack">
        <section v-for="[groupName, list] in groupedSettings" :key="groupName" class="settings-group-card">
          <div class="settings-group-head">
            <p class="setting-key">{{ groupName }}</p>
          </div>

          <div class="settings-list">
            <article v-for="item in list" :key="item.key" class="setting-row">
              <p class="setting-key">{{ item.key }}</p>
              <div class="setting-row-fields">
                <input v-model="item.value" class="setting-input" :disabled="saving" />
                <textarea v-model="item.desc" class="setting-textarea setting-textarea-compact" :disabled="saving" rows="2" />
              </div>
            </article>
          </div>
        </section>
      </div>
    </section>
  </main>
</template>
