import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import './styles.css'
import { isAdminLoggedIn } from './utils/auth'
import AdminDashboard from './pages/AdminDashboard.vue'
import AdminEmployees from './pages/AdminEmployees.vue'
import AdminLogin from './pages/AdminLogin.vue'
import AdminSettings from './pages/AdminSettings.vue'
import AdminStoreDetail from './pages/AdminStoreDetail.vue'
import AdminStores from './pages/AdminStores.vue'
import AdminVisits from './pages/AdminVisits.vue'
import AdminLogs from './pages/AdminLogs.vue'

const routes = [
  {
    path: '/',
    component: AdminLogin,
    meta: {
      guestOnly: true
    }
  },
  {
    path: '/dashboard',
    component: AdminDashboard,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/employees',
    component: AdminEmployees,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/stores',
    component: AdminStores,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/stores/:id',
    component: AdminStoreDetail,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/visits',
    component: AdminVisits,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/logs',
    component: AdminLogs,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/settings',
    component: AdminSettings,
    meta: {
      requiresAuth: true
    }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to) => {
  const loggedIn = isAdminLoggedIn()

  if (to.meta.requiresAuth && !loggedIn) {
    return '/'
  }

  if (to.meta.guestOnly && loggedIn) {
    return '/dashboard'
  }

  return true
})

createApp(App).use(router).mount('#app')

