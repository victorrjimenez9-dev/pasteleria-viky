<template>
  <div class="container page-container">
    <h1 class="page-title">Nuestro Dulce Menú</h1>
    <p class="subtitle" v-if="!loading && !searchTerm">
      Explora nuestra selección de postres hechos con amor.
    </p>

    <!-- Filtros por Categoría -->
    <div class="category-filters">
      <button @click="filterByCategory('Todos')" :class="{ active: selectedCategory === 'Todos' }">
        Todos
      </button>
      <button v-for="category in categories" :key="category" @click="filterByCategory(category)" :class="{ active: selectedCategory === category }">
        {{ category }}
      </button>
    </div>

    <!-- Barra de Búsqueda -->
    <div class="search-bar">
      <input
        type="text"
        v-model="searchTerm"
        placeholder="Buscar un pastel, postre..."
        @keyup.enter="performSearch"
      />
      <button @click="performSearch" class="btn">Buscar</button>
    </div>

    <!-- Mensaje de Carga -->
    <div v-if="loading" class="loading-message">Cargando delicias...</div>

    <!-- Mensaje de Error -->
    <div v-if="error" class="error-message">{{ error }}</div>

    <!-- Grid de Productos -->
    <div v-if="!loading && !error && products.length > 0" class="products-grid">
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

    <!-- Mensaje si no hay resultados -->
    <div v-if="!loading && !error && products.length === 0" class="empty-message">
      <p>No se encontraron productos. ¿Por qué no pruebas todos nuestros productos?</p>
      <button @click="resetSearch" class="btn">Ver Todos los Productos</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';

const products = ref([]);
const allProducts = ref([]); // Para guardar una copia de todos los productos
const loading = ref(true);
const error = ref(null);
const categories = ref([]);
const selectedCategory = ref('Todos');
const searchTerm = ref('');

const fetchAllData = async () => {
  try {
    loading.value = true;
    error.value = null;

    // Hacemos las dos peticiones en paralelo para más eficiencia
    const [productsResponse, categoriesResponse] = await Promise.all([
      fetch('http://localhost:3000/api/products'),
      fetch('http://localhost:3000/api/categories')
    ]);

    if (!productsResponse.ok) throw new Error('No se pudieron cargar los productos.');
    if (!categoriesResponse.ok) throw new Error('No se pudieron cargar las categorías.');

    allProducts.value = await productsResponse.json();
    products.value = allProducts.value; // Al inicio, mostramos todos
    categories.value = await categoriesResponse.json();

  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const performSearch = async () => {
  if (!searchTerm.value.trim()) {
    resetSearch();
    return;
  }
  selectedCategory.value = 'Todos'; // Limpiamos el filtro de categoría al buscar
  try {
    loading.value = true;
    error.value = null;
    const response = await fetch(`http://localhost:3000/api/products/search?q=${searchTerm.value}`);
    if (!response.ok) throw new Error('Error al realizar la búsqueda.');
    products.value = await response.json();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const filterByCategory = async (category) => {
  selectedCategory.value = category;
  searchTerm.value = ''; // Limpiamos la búsqueda al cambiar de categoría
  loading.value = true;
  error.value = null;
  const url = category === 'Todos'
    ? 'http://localhost:3000/api/products'
    : `http://localhost:3000/api/products?category=${category}`;
  const response = await fetch(url);
  products.value = await response.json();
  loading.value = false;
};

const resetSearch = () => {
  searchTerm.value = '';
  filterByCategory('Todos'); // Al resetear, mostramos todos los productos
};

onMounted(() => {
  fetchAllData();
});
</script>

<style scoped>
.page-container { padding-top: 2rem; min-height: 70vh; }
.page-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.8rem; color: var(--color-accent); }
.subtitle { text-align: center; font-size: 1.2rem; color: var(--color-text-secondary); margin-bottom: 3rem; }

.category-filters {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: 2.5rem;
  flex-wrap: wrap;
}
.category-filters button {
  /* Nuevo diseño de píldora */
  padding: 0.6rem 1.2rem;
  border-radius: 9999px;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.2s ease-in-out;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text-secondary);
  cursor: pointer;
}
.category-filters button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0,0,0,0.08);
}
.category-filters button.active {
  background-color: var(--color-accent);
  color: white;
  border-color: var(--color-accent);
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.search-bar { display: flex; max-width: 500px; margin: 0 auto 3rem; gap: 0.5rem; }
.search-bar input { flex-grow: 1; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: 8px; font-size: 1rem; background-color: var(--color-surface); color: var(--color-text-primary); }
.loading-message, .error-message, .empty-message { text-align: center; font-size: 1.2rem; padding: 2rem; }
.empty-message .btn { margin-top: 1rem; }
.products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 2rem; }
.product-card { background: var(--color-surface); border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06); overflow: hidden; text-align: center; transition: transform 0.3s ease, box-shadow 0.3s ease; border: 1px solid var(--color-border); }
.product-card:hover { transform: translateY(-5px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05); }
.product-card-link { text-decoration: none; color: inherit; }
.product-image { width: 100%; height: 200px; object-fit: cover; }
.product-info { padding: 1.5rem; }
.product-name { font-size: 1.3rem; margin: 0 0 0.5rem; color: var(--color-text-primary); font-weight: 600; }
.product-price { font-size: 1.2rem; color: var(--color-accent); font-weight: bold; margin-bottom: 1rem; }
.btn-add-cart { width: 100%; }
</style>