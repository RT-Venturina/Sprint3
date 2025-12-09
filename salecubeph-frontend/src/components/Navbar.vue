<template>
  <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
    <div class="container-fluid">
      <router-link to="/dashboard" class="navbar-brand d-flex align-items-center">
        <i class="bi bi-cube me-2 text-primary"></i>
        <span>SaleCubePH</span>
      </router-link>
      
      <div class="navbar-nav ms-auto">
        <div class="nav-item dropdown">
          <a class="nav-link dropdown-toggle d-flex align-items-center" href="#" role="button" data-bs-toggle="dropdown">
            <i class="bi bi-person-circle me-2"></i>
            {{ auth.user?.username }}
            <span class="badge bg-primary ms-2">{{ auth.userRole }}</span>
          </a>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" href="#" @click="logout">Logout</a></li>
          </ul>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const logout = () => {
  auth.clearAuth()
  router.push('/login')
}
</script>