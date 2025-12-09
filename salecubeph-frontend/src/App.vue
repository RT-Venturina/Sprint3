<template>
  <div class="app-layout">
    <aside class="sidebar-container">
      <div class="sidebar-header">
        <img :src="SaleCubeLogo" alt="SaleCube Icon" class="sidebar-logo-icon">
        <span class="logo-text">SaleCube</span>
      </div>
      
      <nav class="sidebar-nav">
        <!-- Hide Dashboard for staff -->
        <router-link 
          v-if="isAdmin" 
          to="/dashboard" 
          class="nav-item" 
          :class="{ active: $route.path === '/dashboard' }"
        >
          <img :src="DashboardIcon" alt="Dashboard Icon" class="nav-img-icon">
          Dashboard
        </router-link>
        
        <router-link to="/products" class="nav-item" :class="{ active: $route.path === '/products' }">
          <img :src="ProductsIcon" alt="Products Icon" class="nav-img-icon">
          Products
        </router-link>
        <router-link to="/stock" class="nav-item" :class="{ active: $route.path === '/stock' }">
          <img :src="StockIcon" alt="Stock Icon" class="nav-img-icon">
          Stocks
        </router-link>
        
        <!-- Hide Reports, Alerts, Users for staff -->
        <router-link 
          v-if="isAdmin" 
          to="/backups" 
          class="nav-item" 
          :class="{ active: $route.path === '/backups' }"
        >
          <img :src="BackupsIcon" alt="Backups Icon" class="nav-img-icon">
          Backups
        </router-link>
        <router-link 
          v-if="isAdmin" 
          to="/alerts" 
          class="nav-item" 
          :class="{ active: $route.path === '/alerts' }"
        >
          <img :src="AlertsIcon" alt="Alerts Icon" class="nav-img-icon">
          Alerts
        </router-link>
        <router-link 
          v-if="isAdmin" 
          to="/users" 
          class="nav-item" 
          :class="{ active: $route.path === '/users' }"
        >
          <img :src="UsersIcon" alt="Users Icon" class="nav-img-icon">
          Users
        </router-link>
        
        <router-link to="/settings" class="nav-item settings-item" :class="{ active: $route.path === '/settings' }">
          <img :src="SettingsIcon" alt="Settings Icon" class="nav-img-icon">
          Settings
        </router-link>
      </nav>

      <a href="#" class="nav-item logout-item" @click="logout">
        <img :src="LogoutIcon" alt="Logout Icon" class="nav-img-icon">
        Logout
      </a>
    </aside>

    <main class="main-content-area">
      <!-- Top Navigation Bar -->
      <nav class="top-bar">
        <div class="search-bar-wrapper" v-if="showSearchBar">
          <input 
            type="text" 
            :placeholder="searchPlaceholder" 
            class="search-input"
            v-model="searchQuery"
          >
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6c757d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
        <div v-else class="search-bar-placeholder"></div>
        
        <div class="user-profile-section">
          <!-- Notification Bell with Dropdown - Only show for admin -->
          <div class="notification-wrapper" v-if="isAdmin">
            <div class="notification-icon" @click="toggleNotifications">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6c757d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"></path>
                <path d="M13.73 21A2 2 0 0 1 10.27 21"></path>
              </svg>
              <span v-if="unreadCount > 0" class="notification-badge">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
            </div>
            
            <!-- Notifications Dropdown -->
            <div v-if="showNotifications" class="notifications-dropdown">
              <div class="dropdown-header">
                <h3>Stock Alerts</h3>
                <span class="alert-count">{{ unreadCount }} alerts</span>
              </div>
              
              <div class="alerts-list">
                <div v-for="notification in notifications" 
                     :key="notification.id" 
                     class="alert-notification"
                     :class="{ unread: !notification.read }"
                     @click="markAsRead(notification.id)">
                  <div class="alert-icon">
                    <span v-if="notification.priority === 'high'">🔴</span>
                    <span v-else-if="notification.priority === 'medium'">🟡</span>
                    <span v-else>🔵</span>
                  </div>
                  <div class="alert-content">
                    <div class="alert-title">{{ notification.title }}</div>
                    <div class="alert-message">{{ notification.message }}</div>
                    <div class="alert-details">
                      <span class="stock-info">{{ notification.productName }}</span>
                      <span class="priority" :class="notification.priority">{{ notification.priority }}</span>
                    </div>
                    <div class="alert-time">{{ formatTime(notification.timestamp) }}</div>
                  </div>
                </div>
                
                <div v-if="notifications.length === 0" class="no-alerts">
                  No stock alerts at the moment
                </div>
              </div>
              
              <div class="dropdown-footer">
                <router-link to="/alerts" class="view-all-link" @click="showNotifications = false">
                  View All Alerts
                </router-link>
              </div>
            </div>
          </div>
          
          <div class="user-info">
            <div class="user-avatar">
              <span class="avatar-text">{{ userInitial }}</span>
            </div>
            <div class="user-details">
              <div class="user-name">{{ authStore.user?.username || 'User' }}</div>
              <div class="user-role">{{ displayRole }}</div>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content Area -->
      <div class="page-content">
        <router-view 
          :search-query="searchQuery"
        ></router-view>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAlertsStore } from '@/stores/alerts'
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'

// Import all assets (make sure these paths are correct)
import SaleCubeLogo from '@/assets/salecube-logo.jpg' 
import DashboardIcon from '@/assets/dashboard.png' 
import StockIcon from '@/assets/stock.png'
import AlertsIcon from '@/assets/alerts.png'
import SettingsIcon from '@/assets/settings.png'
import BackupsIcon from '@/assets/backups.png'
import UsersIcon from '@/assets/users.png'
import ProductsIcon from '@/assets/products.png'
import LogoutIcon from '@/assets/logout.png'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const alertsStore = useAlertsStore()
const searchQuery = ref('')
const showNotifications = ref(false)
const alertsInitialized = ref(false)

// Compute user role and info
const isAdmin = computed(() => authStore.userRole === 'admin')
const userInitial = computed(() => authStore.user?.username?.charAt(0)?.toUpperCase() || 'U')
const displayRole = computed(() => isAdmin.value ? 'Administrator' : 'Staff')

// Compute whether to show search bar based on current route
const showSearchBar = computed(() => {
  return route.path === '/products' || route.path === '/stock'
})

// Compute search placeholder based on current route
const searchPlaceholder = computed(() => {
  if (route.path === '/products') return 'Search products...'
  if (route.path === '/stock') return 'Search stock...'
  return 'Search...'
})

// Compute unread notifications count - now from the store
const unreadCount = computed(() => alertsStore.unreadCount)

// Generate notifications for dropdown from store data
const notifications = computed(() => {
  return alertsStore.allAlerts.map(alert => {
    // Convert alert type to priority for the dropdown
    let priority = 'low'
    if (alert.type === 'critical') priority = 'high'
    if (alert.type === 'warning') priority = 'medium'
    
    return {
      id: alert.id,
      title: alert.title,
      message: alert.message,
      productName: alert.product_name || 'System',
      priority: priority,
      read: alert.read,
      timestamp: alert.timestamp
    }
  })
})

// Toggle notifications dropdown
const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  // Only refresh alerts when opening dropdown if we haven't initialized yet
  if (showNotifications.value && !alertsInitialized.value) {
    alertsStore.loadAlerts()
    alertsInitialized.value = true
  }
}

// Mark notification as read - now using the store
// In stores/alerts.js - enhance the markAsRead method
const markAsRead = (alertId) => {
  const alert = alerts.value.find(a => a.id === alertId)
  if (alert && !alert.read) {
    alert.read = true
    console.log('✅ Alert marked as read:', alertId, 'Unread count:', unreadCount.value)
    
    // Force a reactive update by reassigning the array
    alerts.value = [...alerts.value]
  }
}

// Format time for display
const formatTime = (timestamp) => {
  const now = new Date()
  const diff = now - new Date(timestamp)
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

// Close notifications when clicking outside
const handleClickOutside = (event) => {
  const notificationWrapper = document.querySelector('.notification-wrapper')
  if (notificationWrapper && !notificationWrapper.contains(event.target)) {
    showNotifications.value = false
  }
}

// Watch for route changes to refresh alerts only when needed
watch(() => route.path, () => {
  // Only refresh alerts when navigating to stock-related pages if we haven't initialized
  if ((route.path === '/stock' || route.path === '/products' || route.path === '/alerts') && !alertsInitialized.value) {
    alertsStore.loadAlerts()
    alertsInitialized.value = true
  }
})

const logout = () => {
  authStore.clearAuth()
  alertsStore.reset() // Reset alerts store on logout
  router.push('/login')
}

// Set up event listeners and initial load
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  
  // Load alerts immediately when app mounts (on login)
  if (isAdmin.value) {
    alertsStore.loadAlerts()
    alertsInitialized.value = true
  }
  
  // Refresh alerts every 5 minutes (only for admin) - but preserve user actions
  const interval = setInterval(() => {
    if (isAdmin.value) {
      alertsStore.syncAlerts() // Use sync instead of load to preserve state
    }
  }, 5 * 60 * 1000)
  
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
    clearInterval(interval)
  })
})
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>

<style scoped>
/* Base Layout */
.app-layout {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f4f6f9;
}

.main-content-area {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.page-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

/* Sidebar Styles */
.sidebar-container {
  width: 250px;
  background-color: #ff3300ff;
  color: white;
  display: flex;
  flex-direction: column;
  padding: 1.5rem 0;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.sidebar-header {
  display: flex;
  align-items: center;
  padding: 0 1.5rem 2rem 1.5rem;
}

.sidebar-logo-icon { 
  height: 32px; 
  margin-right: 0.75rem; 
}

.logo-text {
  font-size: 1.5rem;
  font-weight: 900;
  color: white;
}

.sidebar-nav {
  flex-grow: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  color: #fff;
  text-decoration: none;
  padding: 0.75rem 0 0.75rem 1.5rem; 
  margin: 0.25rem 0;
  font-size: 1rem;
  font-weight: 500;
  transition: background-color 0.2s, color 0.2s;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.nav-img-icon {
  width: 30px; 
  height: 30px;
  margin-right: 1rem;
  object-fit: contain;
}

.nav-icon {
  margin-right: 1rem;
  font-size: 1.1rem;
}

.nav-item.active {
  background-color: white;
  color: #ff3300ff;
  border-radius: 0 25px 25px 0; 
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  padding-left: 1.7rem;
  padding-right: 2rem; 
}

.settings-item {
  margin-top: 0.25rem; 
}

.logout-item {
  margin-top: auto;
  padding-bottom: 0;
}

/* Top Bar Styles */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  gap: 1rem;
  flex-shrink: 0;
}

.search-bar-wrapper {
  flex-grow: 1;
  position: relative;
  max-width: 600px; 
}

.search-bar-placeholder {
  flex-grow: 1;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  color: #333;
}

.search-input:focus {
  outline: none;
  border-color: #ff3300ff;
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
}

.user-profile-section {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

/* Notification Styles */
.notification-wrapper {
  position: relative;
}

.notification-icon {
  position: relative;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.notification-icon:hover {
  background-color: #f8f9fa;
}

.notification-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  background-color: #ff3300ff;
  border-radius: 50%;
  color: white;
  font-size: 0.7rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Notifications Dropdown */
.notifications-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 350px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  margin-top: 0.5rem;
}

.dropdown-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dropdown-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #333;
}

.alert-count {
  background: #ff3300ff;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.alerts-list {
  max-height: 300px;
  overflow-y: auto;
}

.alert-notification {
  display: flex;
  align-items: flex-start;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
  cursor: pointer;
}

.alert-notification:hover {
  background-color: #f8f9fa;
}

.alert-notification:last-child {
  border-bottom: none;
}

.alert-notification.unread {
  background-color: #f0f8ff;
  border-left: 3px solid #ff3300ff;
}

.alert-icon {
  margin-right: 0.75rem;
  font-size: 1.2rem;
  margin-top: 0.2rem;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-weight: 600;
  color: #333;
  margin-bottom: 0.25rem;
}

.alert-message {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.alert-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}

.stock-info {
  color: #dc3545;
  font-weight: 500;
}

.priority {
  padding: 0.2rem 0.5rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 600;
}

.priority.high {
  background: #fee2e2;
  color: #dc2626;
}

.priority.medium {
  background: #fef3c7;
  color: #d97706;
}

.priority.low {
  background: #d1fae5;
  color: #065f46;
}

.alert-time {
  font-size: 0.75rem;
  color: #6c757d;
}

.no-alerts {
  padding: 2rem 1.5rem;
  text-align: center;
  color: #6c757d;
  font-style: italic;
}

.dropdown-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e9ecef;
  text-align: center;
}

.view-all-link {
  color: #ff3300ff;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
}

.view-all-link:hover {
  text-decoration: underline;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.user-info:hover {
  background-color: #f8f9fa;
}

.user-avatar {
  width: 40px;
  height: 40px;
  background: #ff3300ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  font-size: 1rem;
}

.avatar-text {
  line-height: 1;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  color: #333;
  font-size: 0.9rem;
}

.user-role {
  color: #6c757d;
  font-size: 0.8rem;
}
</style>