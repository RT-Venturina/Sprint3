<template>
  <div class="content-body">
    <div class="page-header">
      <div>
        <h1>Stock Management</h1>
      </div>
      <div class="header-actions">
      </div>
    </div>

    <!-- Search Results Info -->
    <div v-if="searchQuery && filteredProducts.length > 0" class="search-info">
      Showing {{ filteredProducts.length }} of {{ products.length }} stock items for "{{ searchQuery }}"
      <button class="btn-clear-search" @click="clearSearch">Clear</button>
    </div>
    <div v-else-if="searchQuery && filteredProducts.length === 0" class="search-info">
      No stock items found for "{{ searchQuery }}"
      <button class="btn-clear-search" @click="clearSearch">Clear</button>
    </div>

    <!-- Filter Section -->
    <div class="filter-section">
      <div class="filter-group">
        <label>Status:</label>
        <select v-model="statusFilter" class="filter-select">
          <option value="all">All Status</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>
      <div class="filter-group">
        <label>Category:</label>
        <select v-model="categoryFilter" class="filter-select">
          <option value="all">All Categories</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </div>
      <div class="filter-group">
        <label>Brand:</label>
        <select v-model="brandFilter" class="filter-select">
          <option value="all">All Brands</option>
          <option v-for="brand in brands" :key="brand" :value="brand">
            {{ brand || 'No Brand' }}
          </option>
        </select>
      </div>
      <button class="btn-clear-search" @click="clearFilters">Clear Filters</button>
    </div>

    <!-- Stock Summary Cards -->
    <div class="stock-grid">
      <div class="stock-card">
        <div class="stock-label">Total Products</div>
        <div class="stock-value">{{ summary.totalProducts }}</div>
        <div class="stock-trend">All Items</div>
      </div>
      <div class="stock-card">
        <div class="stock-label">In Stock</div>
        <div class="stock-value">{{ summary.inStock }}</div>
        <div class="stock-trend positive">Available</div>
      </div>
      <div class="stock-card">
        <div class="stock-label">Low Stock</div>
        <div class="stock-value">{{ summary.lowStock }}</div>
        <div class="stock-trend warning">Need Reorder</div>
      </div>
      <div class="stock-card">
        <div class="stock-label">Out of Stock</div>
        <div class="stock-value">{{ summary.outOfStock }}</div>
        <div class="stock-trend negative">Restock Needed</div>
      </div>
    </div>

    <!-- Stock Table -->
    <div class="table-container">
      <div class="table-header">
        <h3>Stock Items ({{ displayedProducts.length }})</h3>
        <div class="table-actions">
          <button class="btn-export" @click="exportToCSV">Export CSV</button>
        </div>
      </div>

      <table class="products-table">
        <thead>
          <tr>
            <th>Product Name</th>
            <th>Brand</th>
            <th>Category</th>
            <th>Variant</th>
            <th>Size</th>
            <th>Unit Price</th>
            <th>Current Stock</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in displayedProducts" :key="p.product_id">
            <td>{{ p.product_name }}</td>
            <td>{{ p.brand || '-' }}</td>
            <td>{{ p.category || '-' }}</td>
            <td>{{ p.variant || '-' }}</td>
            <td>{{ p.size || '-' }}</td>
            <td>₱{{ parseFloat(p.unit_price).toFixed(2) }}</td>
            <td :class="getStockLevelClass(p.stock_level)">{{ p.stock_level }}</td>
            <td>
              <span class="status-badge" :class="getStatusClass(p.stock_level)">
                {{ getStatusText(p.stock_level) }}
              </span>
            </td>
            <td>
              <button class="btn-action" @click="updateStock(p, 'in')">Stock In</button>
              <button class="btn-action" @click="updateStock(p, 'out')">Stock Out</button>
            </td>
          </tr>
          <tr v-if="displayedProducts.length === 0">
            <td colspan="9" class="no-data">
              {{ searchQuery ? 'No stock items match your search' : 'No stock items found' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import http from '@/api/http'

// Define props to receive searchQuery from parent
const props = defineProps({
  searchQuery: {
    type: String,
    default: ''
  }
})

const authStore = useAuthStore()
const products = ref([])
const error = ref("")

// Remove local searchQuery since we get it from props
const statusFilter = ref("all")
const categoryFilter = ref("all")
const brandFilter = ref("all")

const loading = ref(false)

// Combined login + fetch products
const loginAndFetch = async () => {
  error.value = "";
  try {
    // 1️⃣ Login as admin
    const loginRes = await http.post("/api/auth/login", {
      username: "admin",
      password: "adminonly123"
    });

    authStore.setAuth(loginRes.data);
    console.log("✅ Logged in:", loginRes.data);

    // 2️⃣ Fetch products
    await loadStock();
  } catch (err) {
    console.error("Error connecting to backend:", err);
    error.value = err.response?.data?.message || err.message;
    // Even if login fails (no backend), try to load stock from mock
    await loadStock();
  }
};

// Filter products based on search query and filters
const filteredProducts = computed(() => {
  let filtered = products.value

  // Search filter - use props.searchQuery from parent
  if (props.searchQuery) {
    const query = props.searchQuery.toLowerCase();
    filtered = filtered.filter(product => 
      product.product_name?.toLowerCase().includes(query) ||
      product.brand?.toLowerCase().includes(query) ||
      product.category?.toLowerCase().includes(query) ||
      product.variant?.toLowerCase().includes(query) ||
      product.size?.toLowerCase().includes(query)
    )
  }

  // Status filter
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(p => getStatusText(p.stock_level) === statusFilter.value)
  }

  // Category filter
  if (categoryFilter.value !== 'all') {
    filtered = filtered.filter(p => p.category === categoryFilter.value)
  }

  // Brand filter
  if (brandFilter.value !== 'all') {
    filtered = filtered.filter(p => p.brand === brandFilter.value)
  }

  return filtered
})

// Alias for template compatibility
const displayedProducts = computed(() => filteredProducts.value)

const summary = computed(() => {
  const totalProducts = products.value.length
  const inStock = products.value.filter(p => getStatusText(p.stock_level) === 'In Stock').length
  const lowStock = products.value.filter(p => getStatusText(p.stock_level) === 'Low Stock').length
  const outOfStock = products.value.filter(p => getStatusText(p.stock_level) === 'Out of Stock').length
  
  return {
    totalProducts,
    inStock,
    lowStock,
    outOfStock
  }
})

const categories = computed(() => {
  return [...new Set(products.value.map(p => p.category).filter(Boolean))]
})

const brands = computed(() => {
  return [...new Set(products.value.map(p => p.brand).filter(Boolean))]
})

const loadStock = async () => {
  try {
    // TRY LOCALSTORAGE FIRST (Mock Mode)
    const savedStocks = localStorage.getItem('salecube_mock_stocks');
    
    // Static product list (matches default in DashboardPage)
    const defaultProducts = [
      { product_id: 1, product_name: 'P-6000', brand: 'Nike', category: 'Sneakers', variant: 'Powder Blue M', size: 'US 8', unit_price: 4000.00 },
      { product_id: 2, product_name: 'Gazelle', brand: 'Adidas', category: 'Sneakers', variant: 'Gazelle White W', size: 'US 7', unit_price: 6500.00 },
      { product_id: 3, product_name: 'Gazelle', brand: 'Adidas', category: 'Sneakers', variant: 'Gazelle White W', size: 'US 5', unit_price: 6500.00 },
      { product_id: 4, product_name: 'UltraBoost', brand: 'Adidas', category: 'Running Shoes', variant: 'Light Black M', size: 'US 9', unit_price: 7500.00 },
      { product_id: 5, product_name: 'UltraBoost', brand: 'Adidas', category: 'Running Shoes', variant: 'Light Black M', size: 'US 7', unit_price: 7500.00 },
      { product_id: 6, product_name: 'Cloudtilt', brand: 'ON', category: 'Lifestyle Shoes', variant: 'Ivory Almond W', size: 'US 6', unit_price: 12000.00 },
      { product_id: 7, product_name: 'Crochet Keychains', brand: null, category: 'Accessories', variant: 'Pokemon Pikachu', size: null, unit_price: 100.00 },
      { product_id: 8, product_name: 'Crochet Keychains', brand: null, category: 'Accessories', variant: 'Pokemon Squirtle', size: null, unit_price: 100.00 },
      { product_id: 9, product_name: 'Labubu', brand: 'Popmart', category: 'Toys & Collectibles', variant: 'Have a Seat V2 Series', size: null, unit_price: 650.00 },
      { product_id: 10, product_name: 'Hirono', brand: 'Popmart', category: 'Toys & Collectibles', variant: 'Hirono x Snoopy Figure', size: null, unit_price: 1700.00 },
      { product_id: 11, product_name: 'CryBaby', brand: 'Popmart', category: 'Toys & Collectibles', variant: 'Wild but Cutie Series', size: null, unit_price: 650.00 },
      { product_id: 12, product_name: 'Kubo', brand: 'Popmart', category: 'Toys & Collectibles', variant: 'Select Your Character Series', size: null, unit_price: 650.00 }
    ];
    
    let stocksData = [];
    
    if (savedStocks) {
      console.log('📦 Found shared mock stocks in localStorage!');
      stocksData = JSON.parse(savedStocks);
    } else {
      // Default stocks if nothing in localStorage
      stocksData = [
        { stock_id: 1, product_id: 1, stock_level: 2, stock_in: 9, stock_out: 7, reorder_level: 3, total_sales_qty: 7, total_sales_value: 28000.00, last_sale_date: '2025-11-10', status: 'Low Stock' },
        { stock_id: 2, product_id: 2, stock_level: 5, stock_in: 7, stock_out: 2, reorder_level: 3, total_sales_qty: 2, total_sales_value: 13000.00, last_sale_date: '2025-11-12', status: 'In Stock' },
        { stock_id: 3, product_id: 3, stock_level: 1, stock_in: 7, stock_out: 6, reorder_level: 3, total_sales_qty: 6, total_sales_value: 39000.00, last_sale_date: '2025-11-14', status: 'Low Stock' },
        { stock_id: 4, product_id: 4, stock_level: 3, stock_in: 6, stock_out: 3, reorder_level: 3, total_sales_qty: 3, total_sales_value: 22500.00, last_sale_date: '2025-11-11', status: 'In Stock' },
        { stock_id: 5, product_id: 5, stock_level: 0, stock_in: 5, stock_out: 5, reorder_level: 3, total_sales_qty: 5, total_sales_value: 37500.00, last_sale_date: '2025-11-09', status: 'Out of Stock' },
        { stock_id: 6, product_id: 6, stock_level: 2, stock_in: 6, stock_out: 4, reorder_level: 3, total_sales_qty: 4, total_sales_value: 48000.00, last_sale_date: '2025-11-13', status: 'Low Stock' },
        { stock_id: 7, product_id: 7, stock_level: 8, stock_in: 10, stock_out: 2, reorder_level: 3, total_sales_qty: 2, total_sales_value: 200.00, last_sale_date: '2025-11-15', status: 'In Stock' },
        { stock_id: 8, product_id: 8, stock_level: 7, stock_in: 9, stock_out: 2, reorder_level: 3, total_sales_qty: 2, total_sales_value: 200.00, last_sale_date: '2025-11-15', status: 'In Stock' },
        { stock_id: 9, product_id: 9, stock_level: 0, stock_in: 3, stock_out: 2, reorder_level: 3, total_sales_qty: 2, total_sales_value: 1300.00, last_sale_date: '2025-11-12', status: 'Out of Stock' },
        { stock_id: 10, product_id: 10, stock_level: 1, stock_in: 4, stock_out: 3, reorder_level: 3, total_sales_qty: 3, total_sales_value: 5100.00, last_sale_date: '2025-11-14', status: 'Low Stock' },
        { stock_id: 11, product_id: 11, stock_level: 2, stock_in: 5, stock_out: 3, reorder_level: 3, total_sales_qty: 3, total_sales_value: 1950.00, last_sale_date: '2025-11-10', status: 'Low Stock' },
        { stock_id: 12, product_id: 12, stock_level: 0, stock_in: 4, stock_out: 4, reorder_level: 3, total_sales_qty: 4, total_sales_value: 2600.00, last_sale_date: '2025-11-09', status: 'Out of Stock' }
      ];
      // Save initial state
      localStorage.setItem('salecube_mock_stocks', JSON.stringify(stocksData));
    }
    
    // Merge static products with dynamic stock data
    products.value = defaultProducts.map(product => {
      const stock = stocksData.find(s => s.product_id === product.product_id);
      return {
        ...product,
        ...stock
      };
    });

    // Also try fetching real API just in case (but don't overwrite if it fails)
    try {
      const res = await http.get('/api/products')
      if (res.data && res.data.length > 0) {
        products.value = res.data;
      }
    } catch (e) {
      console.warn('Backend API failed, using mock data');
    }

  } catch (err) {
    console.error("Failed to fetch stock:", err)
    error.value = "Failed to load stock items"
  }
}

// 🔥 CRITICAL: Function to notify dashboard of sales
const notifyDashboardOfSale = (salesValue) => {
  console.log('💰 Notifying dashboard of sale:', salesValue);
  
  // Method 1: Store in localStorage (most reliable)
  const saleData = {
    timestamp: new Date().toISOString(),
    revenue: salesValue,
    type: 'stock_out'
  };
  localStorage.setItem('dashboardSaleUpdate', JSON.stringify(saleData));
  console.log('✅ Sale data stored in localStorage');
  
  // Method 2: Also dispatch event as backup
  window.dispatchEvent(new CustomEvent('salesUpdated', {
    detail: saleData
  }));
}

const saveMockDataToLocalStorage = () => {
  // Extract stock data from the current products view
  const stocksData = products.value.map(p => ({
    stock_id: p.stock_id,
    product_id: p.product_id,
    stock_level: p.stock_level,
    stock_in: p.stock_in,
    stock_out: p.stock_out,
    reorder_level: p.reorder_level,
    total_sales_qty: p.total_sales_qty,
    total_sales_value: p.total_sales_value,
    last_sale_date: p.last_sale_date,
    status: getStatusText(p.stock_level) // Update status based on level
  }));
  
  localStorage.setItem('salecube_mock_stocks', JSON.stringify(stocksData));
  console.log('💾 Mock data saved to localStorage');
}

const updateStock = async (product, type) => {
  const action = type === 'in' ? 'stock in' : 'stock out'
  const quantity = prompt(`Enter quantity to ${action} for ${product.product_name}:`, "1")
  
  if (!quantity || isNaN(quantity) || parseInt(quantity) <= 0) {
    alert("Please enter a valid quantity")
    return
  }

  try {
    const qty = parseInt(quantity);
    
    // OPTIMISTIC UPDATE (Update local state immediately)
    const productIndex = products.value.findIndex(p => p.product_id === product.product_id);
    if (productIndex === -1) return;
    
    const p = products.value[productIndex];
    let salesValue = 0;

    if (type === 'in') {
      p.stock_level = (p.stock_level || 0) + qty;
      p.stock_in = (p.stock_in || 0) + qty;
    } else {
      if ((p.stock_level || 0) < qty) {
        alert(`Not enough stock! Only ${p.stock_level} items available.`)
        return
      }
      p.stock_level = (p.stock_level || 0) - qty;
      p.stock_out = (p.stock_out || 0) + qty;
      
      // Calculate sales
      salesValue = qty * parseFloat(p.unit_price);
      p.total_sales_qty = (p.total_sales_qty || 0) + qty;
      p.total_sales_value = (parseFloat(p.total_sales_value) || 0) + salesValue;
      p.last_sale_date = new Date().toISOString().split('T')[0];
    }
    
    // Save to localStorage (Mock Mode Persistence)
    saveMockDataToLocalStorage();
    
    // Notify Dashboard if sale occurred
    if (salesValue > 0) {
      notifyDashboardOfSale(salesValue);
    }
    
    alert(`Stock ${action} successful!${salesValue > 0 ? ` Sales recorded: ₱${salesValue.toFixed(2)}` : ''}`);

    // Try real API update (fire and forget/catch)
    try {
      if (type === 'in') {
        const updateData = { stock_in: qty }
        await http.put(`/api/stocks/${product.product_id}`, updateData)
      } else {
        const updateData = { 
          stock_out: qty,
          total_sales_qty: p.total_sales_qty,
          total_sales_value: p.total_sales_value,
          last_sale_date: p.last_sale_date
        }
        await http.put(`/api/stocks/${product.product_id}`, updateData)
      }
    } catch (apiErr) {
      console.warn('API update failed, but local state updated:', apiErr);
    }
    
  } catch (err) {
    console.error(`Error updating stock ${type}:`, err)
    error.value = err.response?.data?.message || `Failed to update stock ${type}`
  }
}

const clearSearch = () => {
  // Since search is controlled by parent, we need to emit an event
  // For now, we'll just refresh the page to clear search
  window.location.reload()
}

const clearFilters = () => {
  statusFilter.value = "all"
  categoryFilter.value = "all"
  brandFilter.value = "all"
  window.location.reload()
}

// CSV Export functionality
const exportToCSV = () => {
  try {
    // Get the data to export (use filtered products if available, otherwise all products)
    const dataToExport = filteredProducts.value.length > 0 ? filteredProducts.value : products.value
    
    if (dataToExport.length === 0) {
      alert('No data available to export')
      return
    }

    // Define CSV headers
    const headers = [
      'Product ID',
      'Product Name',
      'Brand',
      'Category',
      'Variant',
      'Size',
      'Unit Price',
      'Current Stock',
      'Status'
    ]

    // Convert data to CSV rows
    const csvRows = [
      headers.join(','), // Header row
      ...dataToExport.map(product => [
        product.product_id || '',
        `"${(product.product_name || '').replace(/"/g, '""')}"`, // Escape quotes
        `"${(product.brand || '').replace(/"/g, '""')}"`,
        `"${(product.category || '').replace(/"/g, '""')}"`,
        `"${(product.variant || '').replace(/"/g, '""')}"`,
        `"${(product.size || '').replace(/"/g, '""')}"`,
        parseFloat(product.unit_price || 0).toFixed(2),
        product.stock_level || 0,
        `"${getStatusText(product.stock_level)}"`
      ].join(','))
    ]

    // Create CSV content
    const csvContent = csvRows.join('\n')

    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    
    link.setAttribute('href', url)
    link.setAttribute('download', `stock_export_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    // Clean up URL object
    URL.revokeObjectURL(url)
    
  } catch (err) {
    console.error('Error exporting CSV:', err)
    error.value = 'Failed to export CSV file'
  }
}

// Get stock level CSS class
const getStockLevelClass = (stockLevel) => {
  if (stockLevel === 0) return 'stock-out'
  if (stockLevel < 3) return 'stock-low'
  return 'stock-ok'
}

// Get status class based on stock level
const getStatusClass = (stockLevel) => {
  if (stockLevel === 0) return 'out-of-stock'
  if (stockLevel < 3) return 'low-stock'
  return 'in-stock'
}

// Get status text based on stock level
const getStatusText = (stockLevel) => {
  if (stockLevel === 0) return 'Out of Stock'
  if (stockLevel < 3) return 'Low Stock'
  return 'In Stock'
}

// Auto-run on page load
onMounted(() => {
  loginAndFetch()
})

// Remove unused variables
const newProduct = ref({})
const selectedProductId = ref("")
const quickStock = ref({})
const showStockModal = ref(false)
const showAddProductModal = ref(false)
</script>

<style scoped src="./Stock.css"></style>