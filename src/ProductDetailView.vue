<template>
  <div class="container page-container">
    <div v-if="loading" class="loading-message">Cargando producto...</div>
    <div v-if="error" class="error-message">{{ error }}</div>
    
    <div v-if="product" class="product-detail-layout">
      <div class="product-image-container">
        <img :src="product.image" :alt="product.name" class="product-image-large">
      </div>
      <div class="product-info-container">
        <h1 class="product-title">{{ product.name }}</h1>
        <p class="product-description">{{ product.description }}</p>
        <p class="product-price-large">${{ product.price.toFixed(2) }}</p>
        
        <div class="purchase-actions">
          <div class="quantity-selector">
            <label for="quantity">Cantidad:</label>
            <input type="number" id="quantity" v-model.number="quantity" min="1" max="20">
          </div>
          <button @click="handleAddToCart" class="btn btn-add-cart-large">
            Añadir al Carrito
          </button>
        </div>
        <div v-if="!store.isLoggedIn" class="login-prompt">
          <RouterLink to="/login">Inicia sesión</RouterLink> para agregar productos a tu carrito.
        </div>
      </div>
    </div>

    <!-- Sección de Reseñas -->
    <div v-if="product" class="reviews-section">
      <h2 class="section-title">Opiniones de Nuestros Clientes</h2>

      <!-- Formulario para dejar una reseña -->
      <div class="review-form-container">
        <div v-if="store.isLoggedIn">
          <h3>Deja tu opinión</h3>
          <form @submit.prevent="submitReview">
            <div class="form-group">
              <label>Calificación:</label>
              <div class="star-rating" @mouseleave="hoverRating = 0">
                <span 
                  v-for="star in 5" 
                  :key="star" 
                  @mouseover="hoverRating = star"
                  @click="newReview.rating = star" 
                  :class="{ 'filled': star <= (hoverRating || newReview.rating) }"
                >★</span>
              </div>
            </div>
            <div class="form-group">
              <label for="comment">Comentario:</label>
              <textarea id="comment" v-model="newReview.comment" rows="4" placeholder="¿Qué te pareció este producto?" required></textarea>
            </div>
            <button type="submit" class="btn" :disabled="submitStatus.submitting">
              {{ submitStatus.submitting ? 'Enviando...' : 'Enviar Reseña' }}
            </button>
            <p v-if="submitStatus.error" class="error-message small">{{ submitStatus.error }}</p>
            <p v-if="submitStatus.success" class="success-message small">¡Gracias por tu opinión!</p>
          </form>
        </div>
        <div v-else class="login-prompt">
          <RouterLink to="/login">Inicia sesión</RouterLink> para dejar una reseña.
        </div>
      </div>

      <!-- Lista de Reseñas Existentes -->
      <div class="reviews-list">
        <div v-if="reviewsLoading" class="loading-message">Cargando opiniones...</div>
        <div v-if="reviewsError" class="error-message">{{ reviewsError }}</div>
        <div v-if="!reviewsLoading && reviews.length === 0" class="empty-message">
          <p>Este producto aún no tiene opiniones. ¡Sé el primero en dejar una!</p>
        </div>
        <div v-else>
          <div v-for="review in reviews" :key="review.id" class="review-card">
            <div class="review-header">
              <span class="review-author">{{ review.author }}</span>
              <span class="review-date">{{ review.date }}</span>
            </div>
            <div class="review-rating">
              <span v-for="star in 5" :key="star" :class="{ 'filled': star <= review.rating }">★</span>
            </div>
            <p class="review-comment">{{ review.comment }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { store } from './store';
import Swal from 'sweetalert2';

const route = useRoute();
const router = useRouter();
const product = ref(null);
const loading = ref(true);
const error = ref(null);
const quantity = ref(1);

const reviews = ref([]);
const reviewsLoading = ref(true);
const reviewsError = ref(null);

const newReview = ref({ rating: 5, comment: '' });
const hoverRating = ref(0); // Para el efecto hover de las estrellas
const submitStatus = ref({ submitting: false, error: null, success: false });

const fetchProduct = async () => {
  const productId = route.params.id;
  try {
    // Asumimos que ya tenemos los productos del menú, si no, los buscamos.
    // Para una app más grande, se haría un fetch a /api/products/:id
    const response = await fetch(`http://localhost:3000/api/products`);
    if (!response.ok) throw new Error('No se pudo conectar con el servidor.');
    
    const allProducts = await response.json();
    product.value = allProducts.find(p => p.id == parseInt(productId)); // CORRECCIÓN: Asegurar que el ID sea un número

    if (!product.value) {
      throw new Error('Producto no encontrado.');
    } else {
      fetchReviews(product.value.id); // Cargar reseñas una vez que tenemos el producto
    }
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const fetchReviews = async (productId) => {
  try {
    reviewsLoading.value = true;
    reviewsError.value = null;
    const response = await fetch(`http://localhost:3000/api/products/${productId}/reviews`);
    if (!response.ok) throw new Error('No se pudieron cargar las opiniones.');
    reviews.value = await response.json();
  } catch (err) {
    reviewsError.value = err.message;
  } finally {
    reviewsLoading.value = false;
  }
};

const submitReview = async () => {
  if (!store.isLoggedIn || !product.value) return;

  submitStatus.value = { submitting: true, error: null, success: false };

  try {
    const response = await fetch(`http://localhost:3000/api/products/${product.value.id}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${store.token}`
      },
      body: JSON.stringify(newReview.value)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'No se pudo enviar la reseña.');
    }

    submitStatus.value.success = true;
    newReview.value = { rating: 5, comment: '' }; // Resetear formulario
    await fetchReviews(product.value.id); // Recargar las reseñas

  } catch (err) {
    submitStatus.value.error = err.message;
  } finally {
    submitStatus.value.submitting = false;
  }
};

const handleAddToCart = async () => {
  if (!store.isLoggedIn) {
    Swal.fire({
      title: 'Inicia Sesión',
      text: 'Por favor, inicia sesión para agregar productos al carrito.',
      icon: 'info',
      confirmButtonText: 'Entendido'
    });
    router.push('/login');
    return;
  }
  
  if (product.value) {
    await store.addToCart(product.value, quantity.value);
    Swal.fire({
      title: '¡Agregado!',
      text: `${quantity.value} x ${product.value.name} ha sido agregado a tu carrito.`,
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    });
  }
};

onMounted(() => {
  fetchProduct();
});

watch(() => route.params.id, fetchProduct);
</script>

<style scoped>
.page-container { padding-top: 2rem; }
.product-detail-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: start; }
.product-image-large { width: 100%; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); }
.product-title { font-family: 'Pacifico', cursive; font-size: clamp(2rem, 5vw, 3rem); color: #2563EB; margin-bottom: 1rem; }
.product-description { font-size: 1.1rem; color: #4B5563; line-height: 1.7; margin-bottom: 1.5rem; }
.product-price-large { font-size: 2.2rem; font-weight: bold; color: #1F2937; margin-bottom: 2rem; }
.purchase-actions { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 1rem; }
.quantity-selector { display: flex; align-items: center; gap: 0.5rem; }
.quantity-selector label { font-weight: bold; color: #1F2937; }
.quantity-selector input { width: 70px; padding: 0.75rem; text-align: center; border: 1px solid #D1D5DB; border-radius: 8px; font-size: 1rem; }
.btn-add-cart-large { padding: 0.8rem 1.5rem; font-size: 1.1rem; }
.login-prompt { margin-top: 1.5rem; color: #4B5563; background-color: #F9FAFB; padding: 1rem; border-radius: 8px; }
.login-prompt a { color: #2563EB; font-weight: bold; text-decoration: none; }

/* Estilos de Reseñas */
.reviews-section { margin-top: 4rem; padding-top: 2rem; border-top: 1px solid #E5E7EB; }
.section-title { font-family: 'Pacifico', cursive; font-size: 2.5rem; color: #2563EB; text-align: center; margin-bottom: 2rem; }
.review-form-container { max-width: 600px; margin: 0 auto 3rem; background: #fff; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
.review-form-container h3 { font-size: 1.5rem; margin-bottom: 1.5rem; color: #1F2937; }
.form-group { margin-bottom: 1rem; }
.form-group label { display: block; font-weight: bold; margin-bottom: 0.5rem; }
.star-rating { display: flex; cursor: pointer; font-size: 2rem; color: #D1D5DB; }
.star-rating span { transition: color 0.1s ease-in-out; }
.star-rating span.filled { color: #FBBF24; }
textarea { width: 100%; padding: 0.8rem; border: 1px solid #D1D5DB; border-radius: 8px; font-size: 1rem; }
.error-message.small { font-size: 0.9rem; margin-top: 0.5rem; }
.success-message.small { font-size: 0.9rem; margin-top: 0.5rem; color: #10B981; }

.reviews-list { max-width: 800px; margin: 0 auto; }
.review-card { background: #fff; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.06); margin-bottom: 1.5rem; }
.review-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
.review-author { font-weight: bold; color: #1F2937; }
.review-date { font-size: 0.9rem; color: #6B7280; }
.review-rating { color: #FBBF24; font-size: 1.2rem; margin-bottom: 0.75rem; }
.review-comment { color: #4B5563; line-height: 1.6; }

@media (max-width: 992px) {
  .product-detail-layout { gap: 2rem; }
}

@media (max-width: 768px) {
  .product-detail-layout { grid-template-columns: 1fr; }
}
</style>