<template>
  <div class="home-view">
    <!-- Sección Héroe -->
    <section class="hero-section">
      <div class="container hero-content">
        <h1 class="hero-title">El Arte de la Repostería</h1>
        <p class="hero-subtitle">Donde cada bocado cuenta una historia de sabor y tradición.</p>
        <RouterLink to="/menu" class="btn hero-btn">Explora Nuestro Menú</RouterLink>
      </div>
    </section>

    <!-- Sección de Productos Destacados -->
    <section class="featured-products-section container">
      <h2 class="section-title">Nuestras Creaciones Destacadas</h2>
      
      <div v-if="loading" class="loading-message">Cargando delicias...</div>
      <div v-if="error" class="error-message">{{ error }}</div>

      <div v-if="!loading && featuredProducts.length" class="carousel-container">
        <div class="carousel-track" :style="{ transform: `translateX(-${currentIndex * (100 / productsToShow)}%)` }">
          <RouterLink v-for="product in featuredProducts" :key="product.id" :to="`/product/${product.id}`" class="product-card-link">
            <div class="product-card">
              <img :src="product.image" :alt="product.name" class="product-image">
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-price">${{ product.price.toFixed(2) }}</p>
              </div>
            </div>
          </RouterLink>
        </div>
        <button @click="prev" class="carousel-btn prev-btn">‹</button>
        <button @click="next" class="carousel-btn next-btn">›</button>
      </div>
    </section>

    <!-- Sección Call to Action - Cake Builder -->
    <section class="cta-section">
      <div class="container cta-content">
        <h2>¿No encuentras lo que buscas?</h2>
        <p>¡Diséñalo tú mismo! Con nuestro constructor de pasteles, tú pones la creatividad y nosotros el sabor.</p>
        <RouterLink to="/cake-builder" class="btn cta-btn">
          Crear Mi Pastel Personalizado
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const featuredProducts = ref([]);
const loading = ref(true);
const error = ref(null);
const currentIndex = ref(0);
const productsToShow = 3; // Cuántos productos mostrar a la vez

const fetchFeaturedProducts = async () => {
  try {
    loading.value = true;
    const response = await fetch('http://localhost:3000/api/products/featured');
    if (!response.ok) {
      throw new Error('No se pudieron cargar los productos destacados.');
    }
    featuredProducts.value = await response.json();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const next = () => {
  if (currentIndex.value < featuredProducts.value.length - productsToShow) {
    currentIndex.value++;
  }
};

const prev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--;
  }
};

onMounted(() => {
  fetchFeaturedProducts();
});
</script>

<style scoped>
.hero-section {
  background-image: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?q=80&w=2070');
  background-size: cover;
  background-position: center;
  color: white;
  text-align: center;
  padding: 6rem 1rem;
  margin-bottom: 4rem;
}

.hero-title {
  font-family: 'Pacifico', cursive;
  font-size: clamp(2.5rem, 5vw, 4rem); /* Fuente responsiva */
  margin-bottom: 1rem;
}

.hero-subtitle {
  font-size: clamp(1.1rem, 2.5vw, 1.5rem); /* Fuente responsiva */
  margin-bottom: 2rem;
  font-weight: 300;
}

.hero-btn {
  font-size: 1.2rem;
  padding: 0.8rem 2rem;
  background-color: #FBBF24;
  border-color: #FBBF24;
  color: #1F2937;
}

.section-title {
  text-align: center;
  font-family: 'Pacifico', cursive;
  font-size: clamp(2rem, 4vw, 2.8rem);
  color: #2563EB;
  margin-bottom: 3rem;
}

.carousel-container {
  position: relative;
  overflow: hidden;
  max-width: 1000px;
  margin: 0 auto;
}

.carousel-track {
  display: flex;
  transition: transform 0.5s ease-in-out;
}

.product-card-link {
  flex: 0 0 calc(100% / 3); /* Muestra 3 productos */
  padding: 0 1rem;
  box-sizing: border-box;
  text-decoration: none;
}

.product-card { background: #fff; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); overflow: hidden; text-align: center; transition: transform 0.3s ease; }
.product-card:hover { transform: translateY(-5px); }
.product-image { width: 100%; height: 200px; object-fit: cover; }
.product-info { padding: 1.5rem; }
.product-name { font-size: 1.3rem; color: #1F2937; font-weight: 600; }
.product-price { font-size: 1.2rem; color: #2563EB; font-weight: bold; }

.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(255, 255, 255, 0.8);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  font-size: 2rem;
  cursor: pointer;
  z-index: 10;
}
.prev-btn { left: -10px; }
.next-btn { right: -10px; }

.cta-section {
  background-color: var(--color-surface);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
  padding: 4rem 1rem;
  text-align: center;
  margin-top: 4rem;
}
.cta-content h2 { font-family: 'Pacifico', cursive; font-size: 2.5rem; color: var(--color-text-primary); margin-bottom: 1rem; }
.cta-content p { font-size: 1.2rem; color: var(--color-text-secondary); max-width: 600px; margin: 0 auto 2rem; }
.cta-btn {
  font-size: 1.2rem;
  padding: 1rem 2.5rem;
}

@media (max-width: 992px) {
  .product-card-link { flex: 0 0 calc(100% / 2); } /* Muestra 2 en tabletas */
}

@media (max-width: 576px) {
  .product-card-link { flex: 0 0 100%; } /* Muestra 1 en móvil */
}
</style>