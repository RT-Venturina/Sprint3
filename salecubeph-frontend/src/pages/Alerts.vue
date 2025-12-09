<template>
  <main class="main-content-area">
    <div class="dashboard-content-body">
      <div class="page-header">
        <div>
          <h1>Alerts & Notifications</h1>
        </div>
        <div class="header-actions">
          <button class="secondary-btn" @click="alertsStore.markAllAsRead" :disabled="alertsStore.loading">
            {{ alertsStore.loading ? 'Processing...' : 'Mark All as Read' }}
          </button>
        </div>
      </div>

      <!-- Alert Summary Cards -->
      <div class="alert-summary-grid">
        <div class="summary-card critical">
          <div class="summary-icon">⚠️</div>
          <div class="summary-content">
            <div class="summary-count">{{ alertsStore.criticalCount }}</div>
            <div class="summary-label">Critical Alerts</div>
          </div>
        </div>
        <div class="summary-card warning">
          <div class="summary-icon">🔔</div>
          <div class="summary-content">
            <div class="summary-count">{{ alertsStore.warningCount }}</div>
            <div class="summary-label">Warnings</div>
          </div>
        </div>
        <div class="summary-card total">
          <div class="summary-icon">📊</div>
          <div class="summary-content">
            <div class="summary-count">{{ alertsStore.totalActiveAlerts }}</div>
            <div class="summary-label">Total Active Alerts</div>
          </div>
        </div>
      </div>

      <!-- Alerts Container - Side by Side Layout -->
      <div class="alerts-container-grid">
        <!-- Critical Alerts -->
        <div class="alert-section" v-if="alertsStore.activeCriticalAlerts.length > 0">
          <div class="section-header">
            <h3>Critical Alerts</h3>
            <span class="alert-count">{{ alertsStore.activeCriticalAlerts.length }}</span>
          </div>
          <div class="alert-list-container">
            <div class="alert-list">
              <div 
                class="alert-item critical" 
                v-for="alert in alertsStore.activeCriticalAlerts" 
                :key="alert.id"
                :class="{ read: alert.read }"
              >
                <div class="alert-icon">⚠️</div>
                <div class="alert-content">
                  <h4>{{ alert.title }}</h4>
                  <p>{{ alert.message }}</p>
                  <div class="alert-meta">
                    <span class="alert-time">{{ formatTime(alert.timestamp) }}</span>
                    <span v-if="alert.read" class="alert-status read">Read</span>
                  </div>
                </div>
                <div class="alert-actions">
                  <button 
                    class="alert-action resolve" 
                    @click="resolveAlert(alert.id)"
                    :disabled="alert.resolved"
                  >
                    {{ alert.resolved ? 'Resolved' : 'Resolve' }}
                  </button>
                  <button class="alert-action dismiss" @click="dismissAlert(alert.id)">
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Warning Alerts -->
        <div class="alert-section" v-if="alertsStore.activeWarningAlerts.length > 0">
          <div class="section-header">
            <h3>Warning Alerts</h3>
            <span class="alert-count">{{ alertsStore.activeWarningAlerts.length }}</span>
          </div>
          <div class="alert-list-container">
            <div class="alert-list">
              <div 
                class="alert-item warning" 
                v-for="alert in alertsStore.activeWarningAlerts" 
                :key="alert.id"
                :class="{ read: alert.read }"
              >
                <div class="alert-icon">🔔</div>
                <div class="alert-content">
                  <h4>{{ alert.title }}</h4>
                  <p>{{ alert.message }}</p>
                  <div class="alert-meta">
                    <span class="alert-time">{{ formatTime(alert.timestamp) }}</span>
                    <span v-if="alert.read" class="alert-status read">Read</span>
                    <span v-if="alert.resolved" class="alert-status resolved">Resolved</span>
                  </div>
                </div>
                <div class="alert-actions">
                  <button 
                    class="alert-action resolve" 
                    @click="resolveAlert(alert.id)"
                    :disabled="alert.resolved"
                  >
                    {{ alert.resolved ? 'Resolved' : 'Resolve' }}
                  </button>
                  <button class="alert-action dismiss" @click="dismissAlert(alert.id)">
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Resolved/Dismissed Alerts Section -->
      <div class="alert-section" v-if="alertsStore.resolvedAlerts.length > 0">
        <div class="section-header">
          <h3>Resolved Alerts</h3>
          <span class="alert-count">{{ alertsStore.resolvedAlerts.length }}</span>
        </div>
        <div class="alert-list-container">
          <div class="alert-list">
            <div 
              class="alert-item resolved" 
              v-for="alert in alertsStore.resolvedAlerts" 
              :key="alert.id"
            >
              <div class="alert-icon">✅</div>
              <div class="alert-content">
                <h4>{{ alert.title }}</h4>
                <p>{{ alert.message }}</p>
                <div class="alert-meta">
                  <span class="alert-time">{{ formatTime(alert.timestamp) }}</span>
                  <span class="alert-status resolved">Resolved</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- No Alerts Message -->
      <div v-if="alertsStore.totalActiveAlerts === 0 && alertsStore.resolvedAlerts.length === 0" class="no-alerts">
        <div class="no-alerts-icon">🎉</div>
        <h3>No Alerts</h3>
        <p>Everything is running smoothly! You're all caught up.</p>
      </div>
    </div>
  </main>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAlertsStore } from '@/stores/alerts'

const alertsStore = useAlertsStore()

// Alert actions
const resolveAlert = (alertId) => {
  alertsStore.resolveAlert(alertId)
}

const dismissAlert = (alertId) => {
  alertsStore.dismissAlert(alertId)
}

// Utility functions
const formatTime = (timestamp) => {
  const now = new Date()
  const alertTime = new Date(timestamp)
  const diffMs = now - alertTime
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minutes ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  if (diffDays === 1) return '1 day ago'
  return `${diffDays} days ago`
}

onMounted(() => {
  // Load alerts if not already loaded
  if (alertsStore.allAlerts.length === 0) {
    alertsStore.loadAlerts()
  }
})
</script>

<style scoped src="./Alerts.css"></style>