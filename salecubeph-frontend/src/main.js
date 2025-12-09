import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import http from "@/api/http";
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap'

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.use(router)

// Initialize auth store AFTER pinia is installed
import { useAuthStore } from '@/stores/auth'
const authStore = useAuthStore()

// Restore auth state from localStorage
const storedToken = localStorage.getItem('token')
const storedUser = localStorage.getItem('user')

if (storedToken && storedUser) {
  try {
    authStore.token = storedToken
    authStore.user = JSON.parse(storedUser)
    console.log('Auth store rehydrated', authStore.token, authStore.user)
  } catch (error) {
    console.error('Error restoring auth state:', error)
    // Clear invalid stored data
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
}

app.mount('#app')