<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { loginAdmin } from '../services/api'
import { saveAdminSession } from '../utils/auth'

const router = useRouter()
const account = ref('admin')
const password = ref('123456')
const errorText = ref('')
const loading = ref(false)

async function handleLogin() {
  if (!account.value || !password.value) {
    errorText.value = '请输入账号和密码'
    return
  }

  loading.value = true
  errorText.value = ''

  try {
    const session = await loginAdmin(account.value, password.value)
    saveAdminSession(session)
    router.replace('/dashboard')
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="login-screen">
    <section class="login-card">
      <p class="eyebrow">内部管理端</p>
      <h1>TT巡店后台</h1>
      <p class="intro">使用管理员账号登录。</p>

      <form @submit.prevent="handleLogin">
        <label class="field">
          <span>账号</span>
          <input v-model="account" :disabled="loading" autocomplete="username" placeholder="请输入账号" />
        </label>

        <label class="field">
          <span>密码</span>
          <input
            v-model="password"
            :disabled="loading"
            type="password"
            autocomplete="current-password"
            placeholder="请输入密码"
          />
        </label>

        <p v-if="errorText" class="form-error">{{ errorText }}</p>

        <button class="primary-action" type="submit" :disabled="loading">
          {{ loading ? '登录中...' : '进入后台' }}
        </button>
      </form>
    </section>
  </main>
</template>
