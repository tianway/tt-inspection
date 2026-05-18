<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { clearAdminSession, getAdminSession } from '../utils/auth'

const route = useRoute()
const router = useRouter()

const navItems = [
  { label: '总览', path: '/dashboard', icon: 'dashboard' },
  { label: '员工管理', path: '/employees', icon: 'users' },
  { label: '门店管理', path: '/stores', icon: 'store' },
  { label: '巡店记录', path: '/visits', icon: 'clipboard' },
  { label: '操作日志', path: '/logs', icon: 'logs' },
  { label: '系统设置', path: '/settings', icon: 'settings' }
]

const currentUser = computed(() => {
  const user = getAdminSession()?.user || null
  if (!user) return null
  if (user.account === 'admin' || user.id === 9001) {
    return {
      ...user,
      role: '后台系统管理员'
    }
  }
  return user
})

function handleOpen(path: string) {
  if (route.path === path) return
  router.push(path)
}

function handleLogout() {
  clearAdminSession()
  router.replace('/')
}
</script>

<template>
  <nav class="admin-nav admin-nav-shell">
    <div>
      <div class="admin-brand">
        <div class="admin-brand-mark">TT</div>
        <div>
          <strong>TT巡店</strong>
          <span>运营后台</span>
        </div>
      </div>

      <div class="admin-nav-links">
        <button
          v-for="item in navItems"
          :key="item.path"
          class="nav-chip"
          :class="{ 'nav-chip-active': route.path === item.path }"
          type="button"
          @click="handleOpen(item.path)"
        >
          <span class="nav-chip-icon">
            <svg v-if="item.icon === 'dashboard'" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4" y="4" width="7" height="7" rx="1.5" />
              <rect x="13" y="4" width="7" height="7" rx="1.5" />
              <rect x="4" y="13" width="7" height="7" rx="1.5" />
              <rect x="13" y="13" width="7" height="7" rx="1.5" />
            </svg>
            <svg v-else-if="item.icon === 'users'" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="9" cy="8" r="3" />
              <path d="M3.5 19c.8-3.2 2.7-5 5.5-5s4.7 1.8 5.5 5" />
              <circle cx="17" cy="9" r="2.4" />
              <path d="M15.4 14.5c2.4.3 4 1.8 4.8 4.5" />
            </svg>
            <svg v-else-if="item.icon === 'store'" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h16l-1.4-4H5.4L4 9Z" />
              <path d="M5 9v10h14V9" />
              <path d="M9 19v-6h6v6" />
              <path d="M4 9c.6 1.5 2.6 1.5 3.2 0 .6 1.5 2.6 1.5 3.2 0 .6 1.5 2.6 1.5 3.2 0 .6 1.5 2.6 1.5 3.2 0 .6 1.5 2.6 1.5 3.2 0" />
            </svg>
            <svg v-else-if="item.icon === 'clipboard'" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5h6" />
              <path d="M9 4.5A2.5 2.5 0 0 1 11.5 2h1A2.5 2.5 0 0 1 15 4.5V6H9V4.5Z" />
              <rect x="5" y="5" width="14" height="16" rx="2" />
              <path d="M8.5 11h7" />
              <path d="M8.5 15h5" />
            </svg>
            <svg v-else-if="item.icon === 'logs'" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 4h14v16H5z" />
              <path d="M8 8h8" />
              <path d="M8 12h8" />
              <path d="M8 16h5" />
            </svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19 12a7.8 7.8 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1L14.5 3h-5l-.3 3.1a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.5a7.8 7.8 0 0 0 0 2l-2 1.5 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.3 3.1h5l.3-3.1a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4-2-1.5c.1-.3.1-.7.1-1Z" />
            </svg>
          </span>
          <span class="nav-chip-copy">{{ item.label }}</span>
        </button>
      </div>
    </div>

    <div class="admin-user-bar">
      <div v-if="currentUser" class="admin-user-info">
        <span>当前账号</span>
        <strong>{{ currentUser.name }}</strong>
        <span>{{ currentUser.role }}</span>
      </div>
      <button class="nav-chip nav-chip-secondary" type="button" @click="handleLogout">退出登录</button>
    </div>
  </nav>
</template>
