<template>
  <!-- Dashboard Overview Section -->
  <div class="dashboard-overview-section">
    <div class="page-header">
      <div class="header-text">
        <h1 class="dashboard-title">Dashboard Overview</h1>
        <p class="page-subtitle">Welcome back! Here's what's happening today.</p>
      </div>
      <div class="header-actions">
        <button class="btn-export" @click="exportReport">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Export Report
        </button>
        <button class="btn-export" @click="manualRefresh" style="margin-left: 10px; background: #28a745;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
          </svg>
          Refresh Data
        </button>
      </div>
    </div>
    
    <div class="stock-grid">
      <!-- Total Revenue -->
      <div class="stock-card">
        <div class="stock-icon revenue">
          ₱
        </div>
        <div class="stock-content">
          <div class="stock-label">Total Revenue</div>
          <div class="stock-value">P{{ formatCurrency(totalRevenue) }}</div>
          <div class="stock-trend" :class="revenueTrend >= 0 ? 'positive' : 'negative'">
            {{ revenueTrend >= 0 ? '+' : '' }}{{ revenueTrend }}% from last period
          </div>
        </div>
      </div>
      
      <!-- Total Products -->
      <div class="stock-card">
        <div class="stock-icon products">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20.5 7.5 9 12 3.5 9.5M4 16h16a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2Z"/>
            <path d="m4 16 8-10 8 10"/>
          </svg>
        </div>
        <div class="stock-content">
          <div class="stock-label">Total Products</div>
          <div class="stock-value">{{ totalProducts }}</div>
          <div class="stock-trend">
            {{ uniqueBrands }} brands
          </div>
        </div>
      </div>
      
      <!-- Stock Status -->
      <div class="stock-card">
        <div class="stock-icon stock">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 3h18v18H3z"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
        </div>
        <div class="stock-content">
          <div class="stock-label">Stock Status</div>
          <div class="stock-status-grid">
            <div class="status-item">
              <span class="status-dot in-stock"></span>
              <span class="status-text">In Stock</span>
              <span class="status-count">{{ stockStatus.inStock }}</span>
            </div>
            <div class="status-item">
              <span class="status-dot low-stock"></span>
              <span class="status-text">Low Stock</span>
              <span class="status-count">{{ stockStatus.lowStock }}</span>
            </div>
            <div class="status-item">
              <span class="status-dot out-of-stock"></span>
              <span class="status-text">Out of Stock</span>
              <span class="status-count">{{ stockStatus.outOfStock }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Main Content Grid -->
  <div class="main-content-grid">
    <!-- Left Column -->
    <div class="content-column">
      <!-- Total Sales Over Time -->
      <div class="chart-card">
        <div class="card-header">
          <h3>Total Sales Over Time</h3>
        </div>
        <div class="chart-container">
          <canvas ref="salesChart"></canvas>
        </div>
      </div>

      <!-- Top Selling Products -->
      <div class="chart-card">
        <div class="card-header">
          <h3>Top Selling Products</h3>
        </div>
        <div class="chart-container">
          <canvas ref="topProductsChart"></canvas>
        </div>
      </div>

      <!-- Sales by Category -->
      <div class="chart-card">
        <div class="card-header">
          <h3>Sales by Category</h3>
        </div>
        <div class="chart-container">
          <canvas ref="categoryChart"></canvas>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="chart-card">
        <div class="card-header">
          <h3>Recent Transactions</h3>
        </div>
        <div class="table-container">
          <table class="transaction-list">
            <thead>
              <tr>
                <th>Time</th>
                <th>Product</th>
                <th class="responsive-hide">Details</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="sale in recentSales" :key="sale.id">
                <td class="time-cell">{{ formatTime(sale.timestamp) }}</td>
                <td>
                  <div class="product-info">
                    <span class="product-name">{{ sale.product_name }}</span>
                  </div>
                </td>
                <td class="responsive-hide">
                  <span class="alert-meta">{{ sale.brand }} • Qty: {{ sale.quantity }}</span>
                </td>
                <td class="amount-cell">+₱{{ formatCurrency(sale.revenue) }}</td>
              </tr>
              <tr v-if="recentSales.length === 0">
                <td colspan="4" class="no-data">No recent transactions</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Right Column -->
    <div class="content-column">
      <!-- Low Stock Alerts -->
      <div v-if="lowStockItems.length > 0" class="alert-card">
        <div class="card-header">
          <h3>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            Low Stock Alerts
          </h3>
        </div>
        <ul class="alert-list">
          <li v-for="item in lowStockItems" :key="item.product_id" class="alert-item">
            <div class="alert-info">
              <span class="alert-product">{{ item.product_name }}</span>
              <span class="alert-meta">{{ item.brand }} • {{ item.size || 'N/A' }}</span>
            </div>
            <span class="alert-badge" :class="item.stock_level === 0 ? '' : 'warning'">
              {{ item.stock_level === 0 ? 'Out of Stock' : `Only ${item.stock_level} left` }}
            </span>
          </li>
        </ul>
      </div>

      <!-- Product Movement Analysis -->
      <div class="chart-card">
        <div class="card-header">
          <h3>Product Movement Analysis</h3>
          <div class="card-actions">
            <button 
              class="tab-btn" 
              :class="{ active: activeTab === 'fast' }"
              @click="activeTab = 'fast'"
            >
              Fast Moving
            </button>
            <button 
              class="tab-btn" 
              :class="{ active: activeTab === 'slow' }"
              @click="activeTab = 'slow'"
            >
              Slow Moving
            </button>
          </div>
        </div>
        <div class="table-container">
          <div v-if="activeTab === 'fast' && fastMovingProducts.length === 0" class="no-data">
            No fast moving products
          </div>
          <div v-else-if="activeTab === 'slow' && slowMovingProducts.length === 0" class="no-data">
            No slow moving products
          </div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Sold</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in (activeTab === 'fast' ? fastMovingProducts : slowMovingProducts)" :key="product.product_id">
                <td>
                  <div class="product-info">
                    <div class="product-name">{{ product.product_name }}</div>
                    <div class="product-meta">{{ product.brand || 'No Brand' }} • {{ product.size || 'N/A' }}</div>
                  </div>
                </td>
                <td class="sales-count">{{ product.total_sales_qty }}</td>
                <td>
                  <span class="status-tag" :class="activeTab === 'fast' ? 'fast' : 'slow'">
                    {{ activeTab === 'fast' ? 'Fast' : 'Slow' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Stock by Size -->
      <div class="chart-card">
        <div class="card-header">
          <h3>Stock by Size</h3>
        </div>
        <div class="chart-container">
          <canvas ref="sizeChart"></canvas>
        </div>
      </div>

      <!-- Stock Summary by Brand -->
      <div class="chart-card">
        <div class="card-header">
          <h3>Stock Summary by Brand</h3>
        </div>
        <div class="chart-container">
          <canvas ref="brandChart"></canvas>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import Chart from 'chart.js/auto'

// Reactive data
const activeTab = ref('fast')
const products = ref([])
const stocks = ref([])
const salesHistory = ref([])
const salesChart = ref(null)
const sizeChart = ref(null)
const topProductsChart = ref(null)
const brandChart = ref(null)
const categoryChart = ref(null)

// Track last sale update
const lastSaleUpdate = ref(null)
const forceRefreshCount = ref(0)

// Chart instances
let salesChartInstance = null
let sizeChartInstance = null
let topProductsChartInstance = null
let brandChartInstance = null
let categoryChartInstance = null

// Computed properties
const lowStockItems = computed(() => {
  return stocks.value
    .filter(stock => {
      const product = products.value.find(p => p.product_id === stock.product_id)
      return product && (stock.stock_level <= 3)
    })
    .map(stock => {
      const product = products.value.find(p => p.product_id === stock.product_id)
      return { ...product, ...stock }
    })
    .sort((a, b) => a.stock_level - b.stock_level)
    .slice(0, 5)
})

const recentSales = computed(() => {
  return salesHistory.value.slice(0, 10)
})

const totalRevenue = computed(() => {
  const revenue = stocks.value.reduce((sum, stock) => sum + parseFloat(stock.total_sales_value || 0), 0)
  console.log('💰 Recalculating total revenue:', revenue);
  return revenue
})

const totalProducts = computed(() => {
  return products.value.length
})

const uniqueBrands = computed(() => {
  const brands = new Set(products.value.map(p => p.brand).filter(b => b))
  return brands.size
})

const stockStatus = computed(() => {
  const inStock = stocks.value.filter(s => s.status === 'In Stock').length
  const lowStock = stocks.value.filter(s => s.status === 'Low Stock').length
  const outOfStock = stocks.value.filter(s => s.status === 'Out of Stock').length
  return { inStock, lowStock, outOfStock }
})

const revenueTrend = computed(() => {
  const totalSales = stocks.value.reduce((sum, stock) => sum + (stock.total_sales_qty || 0), 0)
  return totalSales > 50 ? 12.5 : totalSales > 20 ? 5.2 : -2.1
})

const salesByCategory = computed(() => {
  const categoryMap = {}
  
  stocks.value.forEach(stock => {
    const product = products.value.find(p => p.product_id === stock.product_id)
    if (product && stock.total_sales_value > 0) {
      const category = product.category || 'Uncategorized'
      if (!categoryMap[category]) {
        categoryMap[category] = 0
      }
      categoryMap[category] += parseFloat(stock.total_sales_value || 0)
    }
  })
  
  return Object.entries(categoryMap)
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
})

const topSellingProducts = computed(() => {
  return [...stocks.value]
    .filter(stock => {
      const product = products.value.find(p => p.product_id === stock.product_id)
      return product && stock.total_sales_qty > 0
    })
    .sort((a, b) => (b.total_sales_qty || 0) - (a.total_sales_qty || 0))
    .slice(0, 8)
    .map(stock => {
      const product = products.value.find(p => p.product_id === stock.product_id)
      return {
        ...product,
        ...stock
      }
    })
})

const fastMovingProducts = computed(() => {
  return stocks.value
    .filter(stock => {
      const product = products.value.find(p => p.product_id === stock.product_id)
      return product && (stock.total_sales_qty || 0) >= 3
    })
    .slice(0, 5)
    .map(stock => {
      const product = products.value.find(p => p.product_id === stock.product_id)
      return {
        ...product,
        ...stock
      }
    })
})

const slowMovingProducts = computed(() => {
  return stocks.value
    .filter(stock => {
      const product = products.value.find(p => p.product_id === stock.product_id)
      return product && (stock.total_sales_qty || 0) <= 2 && (stock.total_sales_qty || 0) > 0
    })
    .slice(0, 5)
    .map(stock => {
      const product = products.value.find(p => p.product_id === stock.product_id)
      return {
        ...product,
        ...stock
      }
    })
})

const brandStockSummary = computed(() => {
  const brandMap = {}
  
  stocks.value.forEach(stock => {
    const product = products.value.find(p => p.product_id === stock.product_id)
    if (product) {
      const brand = product.brand || 'No Brand'
      if (!brandMap[brand]) {
        brandMap[brand] = {
          brand,
          totalStock: 0,
          totalValue: 0,
          productCount: 0
        }
      }
      brandMap[brand].totalStock += stock.stock_level || 0
      brandMap[brand].totalValue += parseFloat(stock.total_sales_value || 0)
      brandMap[brand].productCount++
    }
  })
  
  return Object.values(brandMap).sort((a, b) => b.totalValue - a.totalValue).slice(0, 6)
})

// Methods
const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const formatCurrency = (value) => {
  return parseFloat(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const exportReport = () => {
  // Create a comprehensive report object
  const report = {
    generatedAt: new Date().toLocaleString(),
    summary: {
      totalRevenue: totalRevenue.value,
      totalProducts: totalProducts.value,
      uniqueBrands: uniqueBrands.value,
      stockStatus: stockStatus.value
    },
    topSellingProducts: topSellingProducts.value,
    salesByCategory: salesByCategory.value,
    brandPerformance: brandStockSummary.value,
    productMovement: {
      fastMoving: fastMovingProducts.value,
      slowMoving: slowMovingProducts.value
    }
  }

  // Convert to JSON string
  const reportData = JSON.stringify(report, null, 2)
  
  // Create a blob and download link
  const blob = new Blob([reportData], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  
  // Optional: Also show a success message
  alert('Dashboard report exported successfully as JSON file!')
}

// Check for sales updates from localStorage
const checkForSalesUpdates = () => {
  try {
    // Method 1: Check for explicit sale events
    const saleDataStr = localStorage.getItem('dashboardSaleUpdate');
    if (saleDataStr) {
      const saleData = JSON.parse(saleDataStr);
      
      // Check if this is a new update
      if (!lastSaleUpdate.value || saleData.timestamp !== lastSaleUpdate.value) {
        console.log('💰💰💰 NEW SALE DETECTED in localStorage:', saleData);
        lastSaleUpdate.value = saleData.timestamp;
        
        // Force refresh
        console.log('🔄🔄🔄 FORCE REFRESHING DASHBOARD DATA...');
        loadSampleData(); // Use loadSampleData to read from shared storage
        
        // Clear the storage after reading to prevent repeated updates
        localStorage.removeItem('dashboardSaleUpdate');
      }
    }

    // Method 2: Check if we need to reload data because of shared storage update
    // This is a simple polling mechanism
    const sharedStockStr = localStorage.getItem('salecube_mock_stocks');
    if (sharedStockStr) {
      // In a real app we might compare timestamps/hashes, here we just reload if we are in fallback mode
      // But to avoid loop, we only do this if we suspect a change or periodically
      // For now, let's rely on explicit events or the manual refresh
    }
    
  } catch (error) {
    console.error('Error checking for sales updates:', error);
  }
}

// Event handler for sales updates
const handleSalesUpdate = (event) => {
  console.log('💰 salesUpdated event received:', event);
  loadSampleData(); // Reload data immediately
}

// Manual refresh function
const manualRefresh = () => {
  console.log('🔄 Manual refresh triggered');
  fetchData(true);
}

// Enhanced fetchData with cache busting
const fetchData = async (force = false) => {
  try {
    console.log('🔄 Fetching latest dashboard data...', { force, count: forceRefreshCount.value });
    
    // Add cache busting to prevent browser caching
    const cacheBuster = force ? `?t=${Date.now()}&force=${forceRefreshCount.value}` : `?t=${Date.now()}`;
    
    const productsResponse = await fetch(`/api/products${cacheBuster}`)
    const stocksResponse = await fetch(`/api/stocks${cacheBuster}`)
    
    if (!productsResponse.ok || !stocksResponse.ok) {
      throw new Error('Failed to fetch data from server');
    }
    
    const productsData = await productsResponse.json()
    const stocksData = await stocksResponse.json()
    
    products.value = productsData
    stocks.value = stocksData
    
    initializeCharts()
  } catch (error) {
    console.error('❌ Error fetching data:', error)
    console.log('🔄 Falling back to local/sample data...');
    loadSampleData()
  }
}

const loadSampleData = () => {
  console.log('📋 Loading data (checking localStorage first)...');
  
  // Default Products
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
  ]

  // Default Stocks
  const defaultStocks = [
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
  ]

  // TRY TO LOAD FROM LOCALSTORAGE FIRST (Shared Mock Data)
  try {
    const savedStocks = localStorage.getItem('salecube_mock_stocks');
    if (savedStocks) {
      console.log('📦 Found shared mock stocks in localStorage!');
      stocks.value = JSON.parse(savedStocks);
    } else {
      console.log('⚠️ No shared mock stocks found, using defaults');
      stocks.value = defaultStocks;
      // Initialize localStorage with defaults so Stock.vue can read it too
      localStorage.setItem('salecube_mock_stocks', JSON.stringify(defaultStocks));
    }
  } catch (e) {
    console.error('Error reading mock stocks:', e);
    stocks.value = defaultStocks;
  }

  // Load products (static for now, but could be shared too)
  products.value = defaultProducts;

  // Load Sales History
  try {
    const history = localStorage.getItem('salecube_sales_history');
    if (history) {
      salesHistory.value = JSON.parse(history);
    }
  } catch (e) {
    console.error('Error loading sales history', e);
  }

  console.log('📋 Data loaded. Total revenue:', totalRevenue.value);

  setTimeout(() => {
    initializeCharts()
  }, 100)
}

const initializeCharts = () => {
  initializeSalesChart()
  initializeTopProductsChart()
  initializeCategoryChart()
  initializeSizeChart()
  initializeBrandChart()
}

const initializeSalesChart = () => {
  if (salesChartInstance) {
    salesChartInstance.destroy()
  }

  const ctx = salesChart.value?.getContext('2d')
  if (!ctx) return

  const salesData = stocks.value.map(stock => ({
    label: products.value.find(p => p.product_id === stock.product_id)?.product_name || 'Unknown',
    value: parseFloat(stock.total_sales_value || 0)
  })).filter(item => item.value > 0)

  salesChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: salesData.map(item => item.label),
      datasets: [{
        label: 'Sales Revenue',
        data: salesData.map(item => item.value),
        borderColor: '#ff3300',
        backgroundColor: 'rgba(255, 51, 0, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: (context) => `₱${formatCurrency(context.raw)}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            callback: (value) => `₱${formatCurrency(value)}`
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  })
}

const initializeTopProductsChart = () => {
  if (topProductsChartInstance) {
    topProductsChartInstance.destroy()
  }

  const ctx = topProductsChart.value?.getContext('2d')
  if (!ctx) return

  const topProducts = topSellingProducts.value.slice(0, 6)

  topProductsChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: topProducts.map(product => product.product_name),
      datasets: [{
        label: 'Units Sold',
        data: topProducts.map(product => product.total_sales_qty),
        backgroundColor: productColors,
        borderWidth: 0,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          title: {
            display: true,
            text: 'Units Sold'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  })
}

const initializeCategoryChart = () => {
  if (categoryChartInstance) {
    categoryChartInstance.destroy()
  }

  const ctx = categoryChart.value?.getContext('2d')
  if (!ctx) return

  const categories = salesByCategory.value

  categoryChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: categories.map(item => item.category),
      datasets: [{
        label: 'Sales Revenue',
        data: categories.map(item => item.revenue),
        backgroundColor: categories.map((_, index) => categoryColors[index % categoryColors.length]),
        borderWidth: 0,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: (context) => `₱${formatCurrency(context.raw)}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            callback: (value) => `₱${formatCurrency(value)}`
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  })
}

const initializeSizeChart = () => {
  if (sizeChartInstance) {
    sizeChartInstance.destroy()
  }

  const ctx = sizeChart.value?.getContext('2d')
  if (!ctx) return

  const sizeData = {}
  products.value.forEach(product => {
    if (product.size) {
      const size = product.size
      if (!sizeData[size]) {
        sizeData[size] = 0
      }
      const stock = stocks.value.find(s => s.product_id === product.product_id)
      sizeData[size] += stock?.stock_level || 0
    }
  })

  const sizes = Object.keys(sizeData)
  const stockLevels = Object.values(sizeData)

  sizeChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sizes,
      datasets: [{
        label: 'Stock Level',
        data: stockLevels,
        backgroundColor: sizes.map((_, index) => sizeColors[index % sizeColors.length]),
        borderWidth: 0,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          title: {
            display: true,
            text: 'Quantity'
          }
        },
        x: {
          grid: {
            display: false
          },
          title: {
            display: true,
            text: 'Sizes'
          }
        }
      }
    }
  })
}

const initializeBrandChart = () => {
  if (brandChartInstance) {
    brandChartInstance.destroy()
  }

  const ctx = brandChart.value?.getContext('2d')
  if (!ctx) return

  const brands = brandStockSummary.value
  const labels = brands.map(brand => brand.brand || 'No Brand')
  const data = brands.map(brand => brand.totalValue)

  brandChartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: brands.map((_, index) => brandColors[index % brandColors.length]),
        borderWidth: 2,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 15,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const label = context.label || ''
              const value = context.raw || 0
              const total = context.dataset.data.reduce((a, b) => a + b, 0)
              const percentage = ((value / total) * 100).toFixed(1)
              return `${label}: ₱${formatCurrency(value)} (${percentage}%)`
            }
          }
        }
      }
    }
  })
}

// Color palettes
const sizeColors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#FFA07A', '#20B2AA', '#778899', '#DEB887', '#5F9EA0'
]

const productColors = [
  '#FF9F40', '#FF6384', '#4BC0C0', '#9966FF', '#FFCD56',
  '#C9CBCF', '#36A2EB', '#FF9F40', '#FF6384', '#4BC0C0'
]

const brandColors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD',
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9', '#FFA07A', '#20B2AA'
]

const categoryColors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
]

onMounted(() => {
  console.log('📊 Dashboard mounted - setting up sales monitoring');
  fetchData(true) // Force refresh on mount
  
  // Method 1: Event listener (backup)
  window.addEventListener('salesUpdated', handleSalesUpdate)
  
  // Method 2: Poll localStorage every 1 second (more frequent)
  const pollInterval = setInterval(checkForSalesUpdates, 1000);
  
  // Method 3: Add manual refresh to window for debugging
  window.manualDashboardRefresh = manualRefresh;
  
  onUnmounted(() => {
    clearInterval(pollInterval);
    window.removeEventListener('salesUpdated', handleSalesUpdate);
    delete window.manualDashboardRefresh;
  })
})

onUnmounted(() => {
  // Clean up event listener
  window.removeEventListener('salesUpdated', handleSalesUpdate)
})
</script>
<style scoped src="./DashboardPage.css"></style>

<style scoped>
/* Alert Card */
.alert-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #ffeeba;
  overflow: hidden;
  margin-bottom: 1.5rem;
}

.alert-card .card-header {
  background: #fff3cd;
  border-bottom: 1px solid #ffeeba;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alert-card .card-header h3 {
  color: #856404;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.alert-list {
  padding: 0;
  margin: 0;
  list-style: none;
}

.alert-item {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.alert-item:last-child {
  border-bottom: none;
}

.alert-info {
  display: flex;
  flex-direction: column;
}

.alert-product {
  font-weight: 600;
  color: #1f2937;
}

.alert-meta {
  font-size: 0.85rem;
  color: #6b7280;
}

.alert-badge {
  background: #dc3545;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 700;
}

.alert-badge.warning {
  background: #ffc107;
  color: #212529;
}

/* Recent Transactions */
.transaction-list {
  width: 100%;
  border-collapse: collapse;
}

.transaction-list th {
  text-align: left;
  padding: 12px 16px;
  font-size: 0.8rem;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
  font-weight: 600;
}

.transaction-list td {
  padding: 12px 16px;
  border-bottom: 1px solid #f3f4f6;
  font-size: 0.875rem;
  color: #374151;
}

.transaction-list tr:last-child td {
  border-bottom: none;
}

.time-cell {
  color: #9ca3af;
  font-size: 0.8rem;
}

.amount-cell {
  font-weight: 600;
  color: #28a745;
}

.responsive-hide {
  display: none;
}

@media (min-width: 768px) {
  .responsive-hide {
    display: table-cell;
  }
}
</style>