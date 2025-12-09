import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import http from '@/api/http'

export const useAlertsStore = defineStore('alerts', () => {
  const alerts = ref([])
  const loading = ref(false)

  // Load alerts from localStorage on store initialization
  const loadFromStorage = () => {
    try {
      const stored = localStorage.getItem('alertsData')
      if (stored) {
        const parsed = JSON.parse(stored)
        alerts.value = parsed
        console.log('📂 Loaded alerts from localStorage:', alerts.value.length)
      }
    } catch (error) {
      console.error('Error loading alerts from localStorage:', error)
    }
  }

  // Save alerts to localStorage
  const saveToStorage = () => {
    try {
      localStorage.setItem('alertsData', JSON.stringify(alerts.value))
      console.log('💾 Saved alerts to localStorage:', alerts.value.length)
    } catch (error) {
      console.error('Error saving alerts to localStorage:', error)
    }
  }

  // Initialize from storage
  loadFromStorage()

  // Computed properties for filtered alerts - only show active alerts
  const activeCriticalAlerts = computed(() => 
    alerts.value.filter(a => a.type === 'critical' && !a.resolved && !a.dismissed)
  )
  
  const activeWarningAlerts = computed(() => 
    alerts.value.filter(a => a.type === 'warning' && !a.resolved && !a.dismissed)
  )
  
  const resolvedAlerts = computed(() => 
    alerts.value.filter(a => a.resolved || a.dismissed)
  )
  
  const allAlerts = computed(() => alerts.value)

  // Count computed properties - only count active alerts
  const criticalCount = computed(() => activeCriticalAlerts.value.length)
  const warningCount = computed(() => activeWarningAlerts.value.length)
  const totalActiveAlerts = computed(() => activeCriticalAlerts.value.length + activeWarningAlerts.value.length)
  const unreadCount = computed(() => alerts.value.filter(alert => !alert.read && !alert.resolved && !alert.dismissed).length)

  // Load alerts from backend (initial load)
  const loadAlerts = async () => {
    try {
      loading.value = true
      console.log('🔄 Fetching alerts from backend...')
      
      // Get products data from API
      const productsRes = await http.get('/api/products')
      console.log('📦 Backend data received:', productsRes.data)
      
      // Create alerts for low stock and out of stock items
      const stockAlerts = productsRes.data
        .filter(product => {
          // Show alerts for items with stock <= 3 (low stock) or stock == 0 (out of stock)
          const shouldAlert = product.stock_level <= 3
          console.log(`📊 ${product.product_name} - Stock: ${product.stock_level}, Alert: ${shouldAlert}`)
          return shouldAlert
        })
        .map(product => {
          const productDisplayName = product.variant 
            ? `${product.product_name} - ${product.variant}`
            : product.product_name
          
          const isCritical = product.stock_level <= 2
          const isOutOfStock = product.stock_level === 0
          
          let title, message
          if (isOutOfStock) {
            title = 'Out of Stock'
            message = `${productDisplayName} is out of stock`
          } else if (isCritical) {
            title = 'Critical Stock'
            message = `${productDisplayName} critically low (${product.stock_level} left)`
          } else {
            title = 'Low Stock Warning'
            message = `${productDisplayName} running low (${product.stock_level} left)`
          }
          
          const alertId = `stock-${product.product_id}`
          
          // Check if alert already exists to preserve state
          const existingAlert = alerts.value.find(a => a.id === alertId)
          
          return {
            id: alertId,
            type: isCritical || isOutOfStock ? 'critical' : 'warning',
            title: title,
            message: message,
            product_name: productDisplayName,
            current_stock: product.stock_level,
            timestamp: existingAlert ? existingAlert.timestamp : new Date().toISOString(),
            read: existingAlert ? existingAlert.read : false,
            resolved: existingAlert ? existingAlert.resolved : false,
            dismissed: existingAlert ? existingAlert.dismissed : false,
            acknowledged: existingAlert ? existingAlert.acknowledged : false
          }
        })

      console.log('📢 Alerts created from backend:', stockAlerts.length)
      
      // Merge with existing alerts, preserving state
      const existingAlertIds = new Set(alerts.value.map(a => a.id))
      const newAlerts = stockAlerts.filter(alert => !existingAlertIds.has(alert.id))
      
      alerts.value = [...alerts.value.filter(a => stockAlerts.some(sa => sa.id === a.id)), ...newAlerts]
      
      saveToStorage()
      
    } catch (error) {
      console.error('❌ Failed to load alerts from backend:', error)
      // Keep existing alerts if API fails
    } finally {
      loading.value = false
    }
  }

  // Alert actions - these will immediately update the counts and save to storage
  const markAllAsRead = () => {
    alerts.value.forEach(alert => {
      alert.read = true
    })
    saveToStorage()
    console.log('✅ All alerts marked as read. Active alerts:', totalActiveAlerts.value)
  }

  const resolveAlert = (alertId) => {
    const alert = alerts.value.find(a => a.id === alertId)
    if (alert) {
      alert.resolved = true
      alert.read = true
      saveToStorage()
      console.log('✅ Alert resolved:', alertId, 'Active alerts:', totalActiveAlerts.value)
    }
  }

  const acknowledgeAlert = (alertId) => {
    const alert = alerts.value.find(a => a.id === alertId)
    if (alert) {
      alert.acknowledged = true
      alert.read = true
      saveToStorage()
      console.log('✅ Alert acknowledged:', alertId, 'Active alerts:', totalActiveAlerts.value)
    }
  }

  const dismissAlert = (alertId) => {
    const alert = alerts.value.find(a => a.id === alertId)
    if (alert) {
      alert.dismissed = true
      alert.read = true
      saveToStorage()
      console.log('✅ Alert dismissed:', alertId, 'Active alerts:', totalActiveAlerts.value)
    }
  }

  const markAsRead = (alertId) => {
    const alert = alerts.value.find(a => a.id === alertId)
    if (alert && !alert.read) {
      alert.read = true
      saveToStorage()
      console.log('✅ Alert marked as read:', alertId, 'Unread count:', unreadCount.value)
    }
  }

  // Reset store on logout
  const reset = () => {
    alerts.value = []
    loading.value = false
    localStorage.removeItem('alertsData')
    console.log('🔄 Alerts store reset')
  }

  return {
    alerts,
    loading,
    activeCriticalAlerts,
    activeWarningAlerts,
    resolvedAlerts,
    allAlerts,
    criticalCount,
    warningCount,
    totalActiveAlerts,
    unreadCount,
    loadAlerts,
    markAllAsRead,
    resolveAlert,
    acknowledgeAlert,
    dismissAlert,
    markAsRead,
    reset
  }
})