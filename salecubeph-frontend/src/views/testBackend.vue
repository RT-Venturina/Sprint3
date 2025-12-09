<template>
  <div class="container mt-5">
    <h1>Test Backend Connection</h1>

    <div v-if="error" class="alert alert-danger">{{ error }}</div>

    <div v-if="products.length">
      <h2>Products JSON:</h2>
      <pre>{{ products }}</pre>
    </div>

    <div v-else>
      <p>Logging in and fetching products...</p>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import { useAuthStore } from "@/stores/auth";
import http from "@/api/http";

export default {
  setup() {
    const authStore = useAuthStore();
    const products = ref([]);
    const error = ref("");

    // Combined login + fetch products
    const loginAndFetch = async () => {
      error.value = "";
      try {
        // 1️⃣ Login as admin
        const loginRes = await http.post("/api/auth/login", {
          username: "admin",
          password: "adminonly123"
        });

        authStore.setAuth(loginRes.data); // Save token in Pinia and localStorage
        console.log("✅ Logged in:", loginRes.data);

        // 2️⃣ Fetch products (token is now attached by Axios interceptor)
        const productsRes = await http.get("/api/products");
        products.value = productsRes.data;
        console.log("Products fetched:", products.value);
      } catch (err) {
        console.error("Error connecting to backend:", err);
        error.value = err.response?.data?.message || err.message;
      }
    };

    // Auto-run on page load
    onMounted(() => {
      loginAndFetch();
    });

    return { products, error };
  },
};
</script>

<style>
pre {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
}
</style>
