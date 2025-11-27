<template>
  <section class="featured-products-section">
    <div class="container">
      <h2 class="section-title">Nuestras Creaciones Destacadas</h2>
      <p class="section-subtitle">Una selección especial de nuestros pasteles más queridos.</p>

      <div v-if="loading" class="loading-message">Cargando delicias...</div>
      <div v-if="error" class="error-message">{{ error }}</div>

      <div v-if="!loading && !error" class="products-grid">
        <RouterLink v-for="product in products" :key="product.id" :to="`/product/${product.id}`" class="product-card-link">
          <div class="product-card">
            <img :src="product.image" :alt="product.name" class="product-image">
            <div class="product-info">
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-price">${{ product.price.toFixed(2) }}</p>
            </div>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';

const products = ref([]);
const loading = ref(true);
const error = ref(null);

const fetchFeaturedProducts = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/products/featured');
    if (!response.ok) {
      throw new Error('No se pudieron cargar los productos destacados.');
    }
    products.value = await response.json();
  } catch (err) {
    error.value = err.message;
    console.error('Error fetching featured products:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchFeaturedProducts);
</script>

<style scoped>
.featured-products-section { padding: 4rem 0; background-color: #F9FAFB; }
.section-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.5rem; color: #2563EB; }
.section-subtitle { text-align: center; font-size: 1.1rem; color: #4B5563; margin-bottom: 3rem; max-width: 600px; margin-left: auto; margin-right: auto; }
.loading-message, .error-message { text-align: center; font-size: 1.2rem; padding: 2rem; }
.products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 2rem; }
.product-card { background: #fff; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06); overflow: hidden; text-align: center; transition: transform 0.3s ease, box-shadow 0.3s ease; }
.product-card:hover { transform: translateY(-5px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05); }
.product-card-link { text-decoration: none; color: inherit; }
.product-image { width: 100%; height: 200px; object-fit: cover; }
.product-info { padding: 1.5rem; }
.product-name { font-size: 1.3rem; margin: 0 0 0.5rem; color: #1F2937; font-weight: 600; }
.product-price { font-size: 1.2rem; color: #2563EB; font-weight: bold; }
</style>