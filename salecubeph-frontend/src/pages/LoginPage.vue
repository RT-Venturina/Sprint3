<template>
  <div class="login-container">
    <div class="form-section">
      <div class="login-form-card">
        <div class="card-body p-5">
          <!-- Logo and Title -->
          <div class="text-center mb-4">
            <div class="logo-container mb-4">
              <img 
                src="@/assets/salecube-logo.jpg" 
                alt="SaleCubePH Logo" 
                class="logo-image"
              />
              <h1 class="logo-text">Stock Management System</h1>
            </div>
          </div>

          <form @submit.prevent="onSubmit">
            <div class="mb-4">
              <label class="form-label">Username</label>
              <input 
                v-model.trim="username" 
                type="text" 
                class="form-control form-input" 
                placeholder="Enter your username" 
                required 
              />
            </div>
            <div class="mb-4">
              <label class="form-label">Password</label>
              <input 
                v-model.trim="password" 
                type="password" 
                class="form-control form-input" 
                placeholder="Enter your password" 
                required 
              />
            </div>
            <button class="btn login-btn w-100 py-3" :disabled="loading">
              <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
              Sign In
            </button>
            <p v-if="error" class="error-message">{{ error }}</p>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAlertsStore } from '@/stores/alerts' // Add this import
import './LoginPage.css'

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const auth = useAuthStore()
const alertsStore = useAlertsStore() // Add this
const router = useRouter()

async function onSubmit() {
  error.value = ''
  loading.value = true
  
  try {
    // Demo credentials check
    if ((username.value === 'admin' && password.value === 'adminonly123') ||
        (username.value === 'staff' && password.value === '14salecubeph')) {
      
      const mockUser = {
        user_id: username.value === 'admin' ? 1 : 2,
        username: username.value,
        role: username.value === 'admin' ? 'admin' : 'staff'
      }
      
      auth.setAuth({ 
        token: 'demo_token_' + Math.random().toString(36).substr(2, 9), 
        user: mockUser
      })
      
      // Alerts will be loaded automatically via the watcher in App.vue
      
      // Redirect based on user role
      const redirectPath = mockUser.role === 'admin' ? '/dashboard' : '/products'
      router.push(redirectPath)
      return
    }

    error.value = 'Invalid credentials. Please try again.'
    
  } catch (e) { 
    console.error('Login error:', e)
    error.value = e.response?.data?.message || 'Invalid credentials. Please try again.'
  } finally { 
    loading.value = false 
  }
}
</script>

<style scoped src="./LoginPage.css"></style>