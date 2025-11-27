<template>
  <div class="dashboard-content">
    <div v-if="loading" class="loading-message">Cargando tus pedidos...</div>
    <div v-if="error" class="error-message">{{ error }}</div>
    <div v-if="orders.length > 0" class="order-list">
      <table>
        <thead>
          <tr>
            <th>ID Pedido</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id" @click="viewOrder(order.id)" class="order-row">
            <td>#{{ order.id }}</td>
            <td>{{ order.date }}</td>
            <td>${{ order.total.toFixed(2) }}</td>
            <td><span class="status-badge">{{ order.status }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else-if="!loading" class="empty-state">
      <p>Aún no has realizado ningún pedido.</p>
      <RouterLink to="/menu" class="btn">Ver Catálogo</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { store } from './store';

const router = useRouter();
const orders = ref([]);
const loading = ref(true);
const error = ref(null);

const viewOrder = (orderId) => {
  router.push(`/order/${orderId}`);
};

onMounted(async () => {
  try {
    const response = await fetch('http://localhost:3000/api/orders', {
      headers: { 'Authorization': `Bearer ${store.token}` }
    });
    if (!response.ok) throw new Error('No se pudieron cargar los pedidos.');
    orders.value = await response.json();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.card { background: #fff; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
.order-list table { width: 100%; border-collapse: collapse; }
.order-list th, .order-list td { padding: 1rem; text-align: left; border-bottom: 1px solid #eee; }
.order-list th { font-weight: bold; color: #5D4037; }
.order-row { cursor: pointer; transition: background-color 0.2s ease; }
.order-row:hover { background-color: #F5F5F5; }
.status-badge { background-color: #EFEBE9; color: #795548; padding: 0.3rem 0.6rem; border-radius: 12px; font-size: 0.9rem; }
.empty-state { text-align: center; padding: 2rem; }
.empty-state p { margin-bottom: 1.5rem; }
.btn { margin-top: 1rem; }
</style>