import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginPage from '@/pages/LoginPage.vue'
import DashboardPage from '@/pages/DashboardPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { 
      path: '/', 
      redirect: () => {
        const authStore = useAuthStore()
        return authStore.isAuthenticated ? 
          (authStore.userRole === 'admin' ? '/dashboard' : '/products') 
          : '/login'
      }
    },
    { 
      path: '/login', 
      component: LoginPage,
      meta: { requiresAuth: false }
    },
    { 
      path: '/dashboard', 
      component: DashboardPage,
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    { 
      path: '/products', 
      component: () => import('@/pages/ProductsPage.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: "/admin/test-backend",
      name: "TestBackend",
      component: () => import("@/views/TestBackend.vue"),
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/stock',
      name: 'Stock',
      component: () => import('@/pages/Stock.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/backups',
      name: 'Backups',
      component: () => import('@/pages/Backups.vue'),
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/alerts',
      name: 'Alerts',
      component: () => import('@/pages/Alerts.vue'),
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/users',
      name: 'Users',
      component: () => import('@/pages/Users.vue'),
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('@/pages/Settings.vue'),
      meta: { requiresAuth: true }
    }
  ]
})

// Enhanced navigation guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  // If route requires authentication and user is not authenticated
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
    return
  }
  
  // If route requires admin but user is not admin
  if (to.meta.requiresAdmin && authStore.userRole !== 'admin') {
    // Redirect staff users to products page
    next('/products')
    return
  }
  
  // If user is already authenticated and tries to access login page
  if (to.path === '/login' && authStore.isAuthenticated) {
    // Redirect based on user role
    const redirectPath = authStore.userRole === 'admin' ? '/dashboard' : '/products'
    next(redirectPath)
    return
  }
  
  // Allow access to all other routes
  next()
})

export default router