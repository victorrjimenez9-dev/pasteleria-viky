<template>
  <div class="container page-container">
    <div v-if="loading" class="loading-message">Cargando detalles del pedido...</div>
    <div v-if="error" class="error-message">{{ error }}</div>

    <div v-if="order" class="order-detail-container">
      <h1 class="page-title">Detalle del Pedido #{{ order.id }}</h1>
      <div class="order-summary">
        <div class="summary-info">
          <p><strong>Fecha del Pedido:</strong> {{ formattedDate }}</p>
          <p><strong>Estado:</strong> <span :class="['status-badge', order.status.toLowerCase()]">{{ order.status }}</span></p>
        </div>
        <div class="summary-pricing">
          <p><span>Subtotal:</span> <span>${{ parseFloat(order.subtotal || 0).toFixed(2) }}</span></p>
          <p v-if="order.discount_amount > 0" class="discount"><span>Descuento ({{ order.coupon_code }}):</span> <span>-${{ parseFloat(order.discount_amount).toFixed(2) }}</span></p>
          <p><span>IVA (16%):</span> <span>${{ parseFloat(order.iva || 0).toFixed(2) }}</span></p>
          <p class="total"><strong>Total:</strong> <strong>${{ parseFloat(order.total).toFixed(2) }}</strong></p>
        </div>
      </div>

      <h2 class="items-title">Productos en este pedido</h2>
      <div class="order-items">
        <div v-for="item in items" :key="item.product_id || item.custom_name" class="order-item">
          <img :src="item.image" :alt="item.name" class="item-image">
          <div class="item-details">
            <h3>{{ item.name }}</h3>
            <!-- Mostrar descripción para pasteles personalizados -->
            <p v-if="item.is_custom" class="item-description">{{ item.custom_description }}</p>
            <p>Cantidad: {{ item.quantity }}</p>
            <p>Precio unitario: ${{ parseFloat(item.price_at_purchase).toFixed(2) }}</p>
          </div>
          <p class="item-subtotal">${{ (parseFloat(item.price_at_purchase) * item.quantity).toFixed(2) }}</p>
        </div>
      </div>
      <RouterLink to="/profile" class="btn btn-back">Volver a Mi Perfil</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { store } from './store';

const route = useRoute();
const order = ref(null);
const items = ref([]);
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  const orderId = route.params.id;
  try {
    const response = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
      headers: { 'Authorization': `Bearer ${store.token}` }
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'No se pudo cargar el pedido.');
    }
    const data = await response.json();
    order.value = data.order;
    items.value = data.items;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-container { padding-top: 2rem; }
.page-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.5rem; color: #5D4037; margin-bottom: 1rem; }
.order-detail-container { background: #fff; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
.order-summary { display: flex; justify-content: space-around; background: #FAFAFA; padding: 1rem; border-radius: 6px; margin-bottom: 2rem; }
.order-summary p { margin: 0; font-size: 1.1rem; }
.status-badge { padding: 0.3rem 0.8rem; border-radius: 999px; font-size: 0.9rem; font-weight: bold; text-transform: capitalize; }
.status-badge.pending { background-color: #FEF3C7; color: #92400E; }
.status-badge.processing { background-color: #DBEAFE; color: #1E40AF; }
.status-badge.shipped { background-color: #D1FAE5; color: #065F46; }
.status-badge.delivered { background-color: #F3F4F6; color: #374151; }
.items-title { font-family: 'Pacifico', cursive; color: #8D6E63; margin-bottom: 1.5rem; text-align: center; }
.order-item { display: grid; grid-template-columns: 80px 1fr auto; gap: 1rem; align-items: center; border-bottom: 1px solid #eee; padding: 1rem 0; }
.order-item:last-child { border-bottom: none; }
.item-image { width: 80px; height: 80px; object-fit: cover; border-radius: 6px; }
.item-details h3 { margin: 0 0 0.5rem; font-size: 1.1rem; }
.item-details p { margin: 0; color: #7D6E63; }
.item-description { font-size: 0.85rem; color: #7D6E63; margin: 0.5rem 0; font-style: italic; }
.item-subtotal { font-weight: bold; font-size: 1.1rem; }
.btn-back { display: block; width: fit-content; margin: 2rem auto 0; }

@media (max-width: 768px) {
  .order-summary { grid-template-columns: 1fr; }
}
</style>