<template>
  <main class="main-content-area">
    <div class="dashboard-content-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">Settings</h1>
        </div>
      </div>

      <div class="settings-container">
        <div class="settings-sidebar">
          <div class="settings-nav">
            <button v-for="tab in tabs" 
                    :key="tab.id" 
                    :class="['nav-item', { active: activeTab === tab.id }]"
                    @click="activeTab = tab.id">
              {{ tab.name }}
            </button>
          </div>
        </div>

        <div class="settings-content">
          <!-- General Settings -->
          <div v-if="activeTab === 'general'" class="settings-section">
            <h3>General Settings</h3>
            <div class="settings-form">
              <div class="form-group">
                <label>Store Name</label>
                <input type="text" v-model="settings.storeName" placeholder="Enter store name">
              </div>
              <div class="form-group">
                <label>Currency</label>
                <select v-model="settings.currency">
                  <option value="PHP">Philippine Peso (PHP)</option>
                  <option value="USD">US Dollar (USD)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Timezone</label>
                <select v-model="settings.timezone">
                  <option value="Asia/Manila">Manila Time (UTC+8)</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Notifications -->
          <div v-if="activeTab === 'notifications'" class="settings-section">
            <h3>Notification Settings</h3>
            <div class="settings-list">
              <div class="setting-item" v-for="setting in notificationSettings" :key="setting.id">
                <div class="setting-info">
                  <h4>{{ setting.name }}</h4>
                  <p>{{ setting.description }}</p>
                </div>
                <label class="toggle-switch">
                  <input type="checkbox" v-model="setting.enabled">
                  <span class="slider"></span>
                </label>
              </div>
            </div>
          </div>

          <!-- Security -->
          <div v-if="activeTab === 'security'" class="settings-section">
            <h3>Security Settings</h3>
            <div class="settings-form">
              <div class="form-group">
                <label>Two-Factor Authentication</label>
                <div class="toggle-group">
                  <span>Enable 2FA</span>
                  <label class="toggle-switch">
                    <input type="checkbox" v-model="securitySettings.twoFactor">
                    <span class="slider"></span>
                  </label>
                </div>
              </div>
              <div class="form-group">
                <label>Session Timeout</label>
                <select v-model="securitySettings.sessionTimeout">
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="120">2 hours</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Save Changes Button -->
          <div class="settings-actions">
            <button class="primary-btn" @click="saveChanges">Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'

const activeTab = ref('general')

const tabs = [
  { id: 'general', name: 'General' },
  { id: 'notifications', name: 'Notifications' },
  { id: 'security', name: 'Security' },
]

const settings = ref({
  storeName: 'SaleCubePH',
  currency: 'PHP',
  timezone: 'Asia/Manila'
})

const notificationSettings = ref([
  { id: 1, name: 'Email Notifications', description: 'Receive email alerts for important events', enabled: true },
  { id: 2, name: 'Push Notifications', description: 'Get push notifications on your device', enabled: true },
  { id: 3, name: 'Low Stock Alerts', description: 'Alert when products are running low', enabled: true },
  { id: 4, name: 'Sales Reports', description: 'Daily and weekly sales summaries', enabled: false }
])

const securitySettings = ref({
  twoFactor: false,
  sessionTimeout: '60'
})

const saveChanges = () => {
  // Here you would typically send the settings to your backend
  console.log('Saving settings:', {
    general: settings.value,
    notifications: notificationSettings.value,
    security: securitySettings.value
  })
  alert('Settings saved successfully!')
}

</script>

<style scoped src="./Settings.css"></style>