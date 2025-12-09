<template>
  <main class="main-content-area">
    <div class="dashboard-content-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">User Management</h1>
        </div>
        <div class="header-actions">
          <button class="btn-export" @click="exportToCSV">Export CSV</button>
          <button class="primary-btn" @click="showAddUserModal = true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 5v14m-7-7h14"/>
            </svg>
            Add User
          </button>
        </div>
      </div>

      <!-- User Statistics -->
      <div class="users-grid">
        <div class="user-stats-card">
          <h3>Total Users</h3>
          <div class="stat-value">{{ userStats.total }}</div>
        </div>
        
        <div class="user-stats-card">
          <h3>Active Users</h3>
          <div class="stat-value">{{ userStats.active }}</div>
        </div>
        
        <div class="user-stats-card">
          <h3>Admin Users</h3>
          <div class="stat-value">{{ userStats.admins }}</div>
        </div>
        
        <div class="user-stats-card">
          <h3>Staff Users</h3>
          <div class="stat-value">{{ userStats.staff }}</div>
        </div>
      </div>

      <!-- Add User Modal -->
      <div v-if="showAddUserModal" class="modal-overlay" @click="showAddUserModal = false">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h2>Add New User</h2>
            <button class="btn-close" @click="showAddUserModal = false">&times;</button>
          </div>
          
          <form @submit.prevent="addUser" class="user-form">
            <div class="form-row">
              <div class="form-group">
                <label>Username *</label>
                <input 
                  v-model="newUser.username" 
                  type="text" 
                  required 
                  placeholder="Enter username"
                >
              </div>
              <div class="form-group">
                <label>Email</label>
                <input 
                  v-model="newUser.email" 
                  type="email" 
                  placeholder="Enter email"
                >
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Password *</label>
                <input 
                  v-model="newUser.password" 
                  type="password" 
                  required 
                  placeholder="Enter password"
                >
              </div>
              <div class="form-group">
                <label>Confirm Password *</label>
                <input 
                  v-model="newUser.confirmPassword" 
                  type="password" 
                  required 
                  placeholder="Confirm password"
                >
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Role *</label>
                <select v-model="newUser.role" required class="form-select">
                  <option value="">Select Role</option>
                  <option value="Administrator">Administrator</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Status</label>
              <div class="status-toggle">
                <label class="toggle-label">
                  <input type="checkbox" v-model="newUser.status" true-value="Active" false-value="Inactive">
                  <span class="toggle-slider"></span>
                  <span class="toggle-text">{{ newUser.status }}</span>
                </label>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="btn-cancel" @click="showAddUserModal = false">
                Cancel
              </button>
              <button type="submit" class="btn-submit" :disabled="loading">
                {{ loading ? 'Adding...' : 'Add User' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Edit User Modal -->
      <div v-if="showEditUserModal" class="modal-overlay" @click="showEditUserModal = false">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h2>Edit User</h2>
            <button class="btn-close" @click="showEditUserModal = false">&times;</button>
          </div>
          
          <form @submit.prevent="updateUser" class="user-form">
            <div class="form-row">
              <div class="form-group">
                <label>Username *</label>
                <input 
                  v-model="editUser.username" 
                  type="text" 
                  required 
                  placeholder="Enter username"
                >
              </div>
              <div class="form-group">
                <label>Email</label>
                <input 
                  v-model="editUser.email" 
                  type="email" 
                  placeholder="Enter email"
                >
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Role *</label>
                <select v-model="editUser.role" required class="form-select">
                  <option value="Administrator">Administrator</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Status</label>
              <div class="status-toggle">
                <label class="toggle-label">
                  <input type="checkbox" v-model="editUser.status" true-value="Active" false-value="Inactive">
                  <span class="toggle-slider"></span>
                  <span class="toggle-text">{{ editUser.status }}</span>
                </label>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="btn-cancel" @click="showEditUserModal = false">
                Cancel
              </button>
              <button type="submit" class="btn-submit" :disabled="loading">
                {{ loading ? 'Updating...' : 'Update User' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Filter Section -->
      <div class="filter-section">
        <div class="filter-group">
          <label>Role:</label>
          <select v-model="roleFilter" class="filter-select">
            <option value="all">All Roles</option>
            <option value="Administrator">Administrator</option>
            <option value="Staff">Staff</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Status:</label>
          <select v-model="statusFilter" class="filter-select">
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
        <button class="clear-filters" @click="clearFilters">Clear Filters</button>
      </div>

      <!-- Users Table -->
      <div class="table-container">
        <div class="table-header">
          <h3>All Users ({{ filteredUsers.length }})</h3>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in filteredUsers" :key="user.user_id">
              <td>
                <div class="user-cell">
                  <div class="user-avatar-small" :style="{ backgroundColor: getAvatarColor(user.username) }">
                    <span>{{ getInitials(user.username) }}</span>
                  </div>
                  <div>
                    <div class="user-name">{{ formatUsername(user.username) }}</div>
                    <div class="user-email">{{ user.email || 'No email' }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span :class="['role-badge', user.role.toLowerCase()]">{{ user.role }}</span>
              </td>
              <td>
                <span :class="['status-badge', user.status.toLowerCase()]">{{ user.status }}</span>
              </td>
              <td>{{ user.last_active || 'Never' }}</td>
              <td>
                <div class="action-buttons">
                  <button class="icon-btn edit" @click="editUserModal(user)" title="Edit">✏️</button>
                  <button class="icon-btn view" @click="viewUser(user)" title="View">👁️</button>
                  <button 
                    class="icon-btn delete" 
                    @click="deleteUser(user.user_id)" 
                    title="Delete"
                    :disabled="user.role === 'Administrator'"
                  >🗑️</button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="5" class="empty-message">
                No users found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import http from '@/api/http'

const users = ref([])
const roleFilter = ref('all')
const statusFilter = ref('all')
const loading = ref(false)

const showAddUserModal = ref(false)
const showEditUserModal = ref(false)

const newUser = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: '',
  status: 'Active'
})

const editUser = ref({})

// Load users from backend
const loadUsers = async () => {
  try {
    // Only admin, staff1, and staff2 users
    users.value = [
      { user_id: 1, username: 'admin', email: 'admin@salecube.com', role: 'Administrator', status: 'Active', last_active: 'Now' },
      { user_id: 2, username: 'staff', email: 'staff@salecube.com', role: 'Staff', status: 'Active', last_active: '2 hours ago' },
    ]
  } catch (error) {
    console.error('Failed to load users:', error)
  }
}

// User statistics
const userStats = computed(() => {
  const total = users.value.length
  const active = users.value.filter(u => u.status === 'Active').length
  const admins = users.value.filter(u => u.role === 'Administrator').length
  const staff = users.value.filter(u => u.role === 'Staff').length
  
  return {
    total,
    active,
    admins,
    staff
  }
})

// Filtered users
const filteredUsers = computed(() => {
  let filtered = users.value

  // Role filter
  if (roleFilter.value !== 'all') {
    filtered = filtered.filter(user => user.role === roleFilter.value)
  }

  // Status filter
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(user => user.status === statusFilter.value)
  }

  return filtered
})

// CSV Export functionality
const exportToCSV = () => {
  try {
    const dataToExport = filteredUsers.value.length > 0 ? filteredUsers.value : users.value
    
    if (dataToExport.length === 0) {
      alert('No data available to export')
      return
    }

    // Define CSV headers
    const headers = [
      'User ID',
      'Username',
      'Email',
      'Role',
      'Status',
      'Last Active'
    ]

    // Convert data to CSV rows
    const csvRows = [
      headers.join(','), // Header row
      ...dataToExport.map(user => [
        user.user_id || '',
        `"${(user.username || '').replace(/"/g, '""')}"`,
        `"${(user.email || '').replace(/"/g, '""')}"`,
        `"${(user.role || '').replace(/"/g, '""')}"`,
        `"${(user.status || '').replace(/"/g, '""')}"`,
        `"${(user.last_active || '').replace(/"/g, '""')}"`
      ].join(','))
    ]

    // Create CSV content
    const csvContent = csvRows.join('\n')

    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    
    link.setAttribute('href', url)
    link.setAttribute('download', `users_export_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    // Clean up URL object
    URL.revokeObjectURL(url)
    
  } catch (err) {
    console.error('Error exporting CSV:', err)
    alert('Failed to export CSV file')
  }
}

// User actions
const addUser = async () => {
  if (newUser.value.password !== newUser.value.confirmPassword) {
    alert('Passwords do not match!')
    return
  }

  loading.value = true
  try {
    // In a real app, you would call:
    // await http.post('/api/auth/register', newUser.value)
    
    // For now, simulate adding user
    const newUserObj = {
      user_id: users.value.length + 1,
      username: newUser.value.username,
      email: newUser.value.email,
      role: newUser.value.role,
      status: newUser.value.status,
      last_active: 'Now'
    }
    
    users.value.push(newUserObj)
    showAddUserModal.value = false
    resetNewUserForm()
    alert('User added successfully!')
  } catch (error) {
    console.error('Failed to add user:', error)
    alert('Failed to add user: ' + (error.response?.data?.message || error.message))
  } finally {
    loading.value = false
  }
}

const updateUser = async () => {
  loading.value = true
  try {
    // In a real app, you would call:
    // await http.put(`/api/users/${editUser.value.user_id}`, editUser.value)
    
    const index = users.value.findIndex(u => u.user_id === editUser.value.user_id)
    if (index !== -1) {
      users.value[index] = { ...users.value[index], ...editUser.value }
    }
    
    showEditUserModal.value = false
    alert('User updated successfully!')
  } catch (error) {
    console.error('Failed to update user:', error)
    alert('Failed to update user: ' + (error.response?.data?.message || error.message))
  } finally {
    loading.value = false
  }
}

const deleteUser = async (userId) => {
  if (!confirm('Are you sure you want to delete this user?')) {
    return
  }

  try {
    // In a real app, you would call:
    // await http.delete(`/api/users/${userId}`)
    
    users.value = users.value.filter(u => u.user_id !== userId)
    alert('User deleted successfully!')
  } catch (error) {
    console.error('Failed to delete user:', error)
    alert('Failed to delete user: ' + (error.response?.data?.message || error.message))
  }
}

const editUserModal = (user) => {
  editUser.value = { ...user }
  showEditUserModal.value = true
}

const viewUser = (user) => {
  alert(`Viewing user: ${user.username}\nEmail: ${user.email}\nRole: ${user.role}\nStatus: ${user.status}`)
}

const clearFilters = () => {
  roleFilter.value = 'all'
  statusFilter.value = 'all'
}

const resetNewUserForm = () => {
  newUser.value = {
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    status: 'Active'
  }
}

// Utility functions
const getInitials = (username) => {
  return username ? username.charAt(0).toUpperCase() : '?'
}

const formatUsername = (username) => {
  return username ? username.charAt(0).toUpperCase() + username.slice(1) : 'Unknown'
}

const getAvatarColor = (username) => {
  const colors = ['#ff7e5f', '#feb47b', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3']
  const index = username ? username.charCodeAt(0) % colors.length : 0
  return colors[index]
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped src="./Users.css"></style>