<template>
  <div class="content-body">
    <div class="page-header">
      <h1>Product Management</h1>
      <div class="header-actions">
        <button class="btn-export" @click="exportToCSV">Export CSV</button>
        <button class="btn-add" @click="showAddModal = true">+ Add Product</button>
      </div>
    </div>

    <!-- Search Results Info -->
    <div v-if="searchQuery && filteredProducts.length > 0" class="search-info">
      Showing {{ filteredProducts.length }} of {{ allProducts.length }} products for "{{ searchQuery }}"
      <button class="btn-clear-search" @click="clearSearch">Clear</button>
    </div>
    <div v-else-if="searchQuery && filteredProducts.length === 0" class="search-info">
      No products found for "{{ searchQuery }}"
      <button class="btn-clear-search" @click="clearSearch">Clear</button>
    </div>

    <!-- Add Product Modal -->
    <div v-if="showAddModal" class="modal-overlay" @click="showAddModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Add New Product</h2>
          <button class="btn-close" @click="closeModal">&times;</button>
        </div>
        
        <form @submit.prevent="addProduct" class="product-form">
          <div class="form-row">
            <div class="form-group">
              <label>Product Name *</label>
              <input 
                v-model="newProduct.product_name" 
                type="text" 
                required 
                placeholder="Enter product name"
                class="required-field"
              >
            </div>
            <div class="form-group">
              <label>Brand *</label>
              <input 
                v-model="newProduct.brand" 
                type="text" 
                required 
                placeholder="Enter brand"
                class="required-field"
              >
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Category *</label>
              <select 
                v-model="newProduct.category" 
                required 
                class="required-field"
              >
                <option value="" disabled>Select category</option>
                <option value="Sneakers">Sneakers</option>
                <option value="Running Shoes">Running Shoes</option>
                <option value="Lifestyle Shoes">Lifestyle Shoes</option>
                <option value="Accessories">Accessories</option>
                <option value="Collectibles">Collectibles</option>
              </select>
            </div>
            <div class="form-group">
              <label>Variant *</label>
              <input 
                v-model="newProduct.variant" 
                type="text" 
                required 
                placeholder="Enter variant"
                class="required-field"
              >
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Size</label>
              <input 
                v-model="newProduct.size" 
                type="text" 
                placeholder="Enter size (optional)"
              >
            </div>
            <div class="form-group">
              <label>Unit Price (₱) *</label>
              <input 
                v-model="newProduct.unit_price" 
                type="number" 
                step="0.01" 
                min="0" 
                required 
                placeholder="0.00"
                class="required-field"
              >
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Initial Stock Level *</label>
              <input 
                v-model="newProduct.initial_stock" 
                type="number" 
                min="0" 
                required 
                placeholder="0"
                class="required-field"
              >
            </div>
            <div class="form-group">
              <label>Reorder Level *</label>
              <input 
                v-model="newProduct.reorder_level" 
                type="number" 
                min="0" 
                required 
                placeholder="3"
                class="required-field"
              >
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-cancel" @click="closeModal">
              Cancel
            </button>
            <button type="submit" class="btn-submit" :disabled="loading || !isFormValid">
              {{ loading ? 'Adding...' : 'Add Product' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Edit Product Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click="showEditModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Edit Product</h2>
          <button class="btn-close" @click="closeEditModal">&times;</button>
        </div>
        
        <form @submit.prevent="updateProduct" class="product-form">
          <div class="form-row">
            <div class="form-group">
              <label>Product Name *</label>
              <input 
                v-model="editingProduct.product_name" 
                type="text" 
                required 
                placeholder="Enter product name"
                class="required-field"
              >
            </div>
            <div class="form-group">
              <label>Brand *</label>
              <input 
                v-model="editingProduct.brand" 
                type="text" 
                required 
                placeholder="Enter brand"
                class="required-field"
              >
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Category *</label>
              <select 
                v-model="editingProduct.category" 
                required 
                class="required-field"
              >
                <option value="" disabled>Select category</option>
                <option value="Sneakers">Sneakers</option>
                <option value="Running Shoes">Running Shoes</option>
                <option value="Lifestyle Shoes">Lifestyle Shoes</option>
                <option value="Accessories">Accessories</option>
                <option value="Collectibles">Collectibles</option>
              </select>
            </div>
            <div class="form-group">
              <label>Variant *</label>
              <input 
                v-model="editingProduct.variant" 
                type="text" 
                required 
                placeholder="Enter variant"
                class="required-field"
              >
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Size</label>
              <input 
                v-model="editingProduct.size" 
                type="text" 
                placeholder="Enter size (optional)"
              >
            </div>
            <div class="form-group">
              <label>Unit Price (₱) *</label>
              <input 
                v-model="editingProduct.unit_price" 
                type="number" 
                step="0.01" 
                min="0" 
                required 
                placeholder="0.00"
                class="required-field"
              >
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-cancel" @click="closeEditModal">
              Cancel
            </button>
            <button type="submit" class="btn-submit" :disabled="loading || !isEditFormValid">
              {{ loading ? 'Updating...' : 'Update Product' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Products Table -->
    <div class="table-container">
      <table class="products-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Brand</th>
            <th>Category</th>
            <th>Variant</th>
            <th>Size</th>
            <th>Unit Price</th>
            <th>Stock Level</th>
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
              <button class="btn-action" @click="editProduct(p)">Edit</button>
              <button class="btn-action btn-delete" @click="confirmDeleteProduct(p)">Delete</button>
            </td>
          </tr>
          <tr v-if="displayedProducts.length === 0">
            <td colspan="9" class="no-data">
              {{ searchQuery ? 'No products match your search' : 'No products found' }}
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

<script>
import { ref, onMounted, computed } from "vue";
import { useAuthStore } from "@/stores/auth";
import http from "@/api/http";

export default {
  props: {
    searchQuery: {
      type: String,
      default: ''
    }
  },
  emits: ['update-search'],
  setup(props, { emit }) {
    const authStore = useAuthStore();
    const allProducts = ref([]);
    const error = ref("");
    const showAddModal = ref(false);
    const showEditModal = ref(false);
    const loading = ref(false);
    const editingProduct = ref(null);

    const newProduct = ref({
      product_name: "",
      brand: "",
      category: "",
      variant: "",
      size: "",
      unit_price: "",
      initial_stock: 0,
      reorder_level: 3
    });

    // CSV Export functionality
    const exportToCSV = () => {
      try {
        // Get the data to export (use filtered products if available, otherwise all products)
        const dataToExport = filteredProducts.value.length > 0 ? filteredProducts.value : allProducts.value;
        
        if (dataToExport.length === 0) {
          alert('No data available to export');
          return;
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
          'Stock Level',
          'Status'
        ];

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
        ];

        // Create CSV content
        const csvContent = csvRows.join('\n');

        // Create and download the file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `products_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up URL object
        URL.revokeObjectURL(url);
        
      } catch (err) {
        console.error('Error exporting CSV:', err);
        error.value = 'Failed to export CSV file';
      }
    };

    // Form validation for add product
    const isFormValid = computed(() => {
      return (
        newProduct.value.product_name.trim() &&
        newProduct.value.brand.trim() &&
        newProduct.value.category &&
        newProduct.value.variant.trim() &&
        newProduct.value.unit_price !== "" &&
        parseFloat(newProduct.value.unit_price) >= 0 &&
        newProduct.value.initial_stock !== "" &&
        parseInt(newProduct.value.initial_stock) >= 0 &&
        newProduct.value.reorder_level !== "" &&
        parseInt(newProduct.value.reorder_level) >= 0
      );
    });

    // Form validation for edit product
    const isEditFormValid = computed(() => {
      if (!editingProduct.value) return false;
      return (
        editingProduct.value.product_name.trim() &&
        editingProduct.value.brand.trim() &&
        editingProduct.value.category &&
        editingProduct.value.variant.trim() &&
        editingProduct.value.unit_price !== "" &&
        parseFloat(editingProduct.value.unit_price) >= 0
      );
    });

    // Filter products based on search query
    const filteredProducts = computed(() => {
      if (!props.searchQuery) {
        return allProducts.value;
      }
      
      const query = props.searchQuery.toLowerCase();
      return allProducts.value.filter(product => 
        product.product_name?.toLowerCase().includes(query) ||
        product.brand?.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query) ||
        product.variant?.toLowerCase().includes(query) ||
        product.size?.toLowerCase().includes(query)
      );
    });

    // Alias for template compatibility
    const displayedProducts = computed(() => filteredProducts.value);

    const clearSearch = () => {
      emit('update-search', '');
    };

    const closeModal = () => {
      showAddModal.value = false;
      resetForm();
    };

    const closeEditModal = () => {
      showEditModal.value = false;
      editingProduct.value = null;
    };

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
        await fetchProducts();
      } catch (err) {
        console.error("Error connecting to backend:", err);
        error.value = err.response?.data?.message || err.message;
      }
    };

    // Fetch products
    const fetchProducts = async () => {
      try {
        const productsRes = await http.get("/api/products");
        allProducts.value = productsRes.data;
        console.log("Products fetched:", allProducts.value);
      } catch (err) {
        console.error("Error fetching products:", err);
        error.value = "Failed to load products";
      }
    };

    // Add new product - FIXED TO INCLUDE INITIAL_STOCK AND REORDER_LEVEL
    const addProduct = async () => {
      if (!isFormValid.value) {
        alert("Please fill in all required fields correctly.");
        return;
      }

      loading.value = true;
      error.value = "";

      try {
        // Prepare product data - NOW INCLUDING INITIAL STOCK AND REORDER LEVEL
        const productData = {
          product_name: newProduct.value.product_name.trim(),
          brand: newProduct.value.brand.trim(),
          category: newProduct.value.category,
          variant: newProduct.value.variant.trim(),
          size: newProduct.value.size.trim(),
          unit_price: parseFloat(newProduct.value.unit_price),
          initial_stock: parseInt(newProduct.value.initial_stock), // ✅ FIXED: Added this
          reorder_level: parseInt(newProduct.value.reorder_level)  // ✅ FIXED: Added this
        };

        await http.post("/api/products", productData);
        
        // Reset form and close modal
        resetForm();
        showAddModal.value = false;
        
        // Refresh products list
        await fetchProducts();
        
        alert("Product added successfully!");
      } catch (err) {
        console.error("Error adding product:", err);
        error.value = err.response?.data?.message || "Failed to add product";
      } finally {
        loading.value = false;
      }
    };

    // Edit product - open modal with product data
    const editProduct = (product) => {
      editingProduct.value = {
        product_id: product.product_id,
        product_name: product.product_name,
        brand: product.brand,
        category: product.category,
        variant: product.variant,
        size: product.size,
        unit_price: product.unit_price
      };
      showEditModal.value = true;
    };

    // Update product
    const updateProduct = async () => {
      if (!isEditFormValid.value) {
        alert("Please fill in all required fields correctly.");
        return;
      }

      loading.value = true;
      error.value = "";

      try {
        const productData = {
          product_name: editingProduct.value.product_name.trim(),
          brand: editingProduct.value.brand.trim(),
          category: editingProduct.value.category,
          variant: editingProduct.value.variant.trim(),
          size: editingProduct.value.size.trim(),
          unit_price: parseFloat(editingProduct.value.unit_price)
        };

        await http.put(`/api/products/${editingProduct.value.product_id}`, productData);
        
        // Close modal and refresh data
        closeEditModal();
        await fetchProducts();
        
        alert("Product updated successfully!");
      } catch (err) {
        console.error("Error updating product:", err);
        error.value = err.response?.data?.message || "Failed to update product";
      } finally {
        loading.value = false;
      }
    };

    // Confirm delete product
    const confirmDeleteProduct = (product) => {
      if (confirm(`Are you sure you want to delete "${product.product_name}"? This action cannot be undone.`)) {
        deleteProduct(product.product_id, product.product_name);
      }
    };

    // Delete product 
    const deleteProduct = async (productId, productName) => {
      loading.value = true;
      error.value = "";

      try {
        console.log("🔄 Attempting to delete product:", productId, productName);
        
        // SIMPLE DELETE REQUEST - This should work with most REST APIs
        const response = await http.delete(`/api/products/${productId}`);
        console.log("✅ Delete response:", response);
        
        // Immediately remove from local state for instant UI update
        allProducts.value = allProducts.value.filter(p => p.product_id !== productId);
        
        alert(`Product "${productName}" deleted successfully!`);
        
      } catch (err) {
        console.error("❌ Delete error:", err);
        
        // If delete fails, try to refresh the list to see current state
        await fetchProducts();
        
        let errorMessage = "Failed to delete product. ";
        
        if (err.response?.status === 401) {
          errorMessage += "Authentication failed. Please try logging in again.";
        } else if (err.response?.status === 403) {
          errorMessage += "You don't have permission to delete products.";
        } else if (err.response?.status === 404) {
          errorMessage += "Product not found. It may have already been deleted.";
        } else if (err.response?.data?.message) {
          errorMessage += err.response.data.message;
        } else {
          errorMessage += "Please check the console for details.";
        }
        
        error.value = errorMessage;
        alert(errorMessage);
      } finally {
        loading.value = false;
      }
    };

    // Reset form
    const resetForm = () => {
      newProduct.value = {
        product_name: "",
        brand: "",
        category: "",
        variant: "",
        size: "",
        unit_price: "",
        initial_stock: 0,
        reorder_level: 3
      };
    };

    // Get stock level CSS class
    const getStockLevelClass = (stockLevel) => {
      if (stockLevel === 0) return 'stock-out';
      if (stockLevel < 3) return 'stock-low'; 
      return 'stock-ok';
    };

    // Get status class based on stock level
    const getStatusClass = (stockLevel) => {
      if (stockLevel === 0) return 'out-of-stock';
      if (stockLevel < 3) return 'low-stock'; 
      return 'in-stock';
    };

    // Get status text based on stock level
    const getStatusText = (stockLevel) => {
      if (stockLevel === 0) return 'Out of Stock';
      if (stockLevel < 3) return 'Low Stock'; 
      return 'In Stock';
    };

    // Auto-run on page load
    onMounted(() => {
      loginAndFetch();
    });

    return { 
      allProducts,
      displayedProducts,
      filteredProducts,
      error, 
      showAddModal,
      showEditModal,
      loading, 
      newProduct,
      editingProduct,
      addProduct, 
      editProduct,
      updateProduct,
      deleteProduct,
      confirmDeleteProduct,
      exportToCSV,
      getStockLevelClass,
      getStatusClass,
      getStatusText,
      clearSearch,
      closeModal,
      closeEditModal,
      isFormValid,
      isEditFormValid
    };
  },
};
</script>

<style scoped src="./ProductsPage.css"></style>