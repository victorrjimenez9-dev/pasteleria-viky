<template>
  <div class="container page-container">
    <h1 class="page-title">Finalizar Compra</h1>

    <div v-if="loading" class="loading-message">Cargando tu pedido...</div>
    <div v-if="error" class="error-message">{{ error }}</div>

    <div v-if="!loading && !error" class="checkout-layout">
      <!-- Columna de Formulario de Envío -->
      <div class="form-column">
        <h2>1. Datos de Envío</h2>
        <form @submit.prevent class="shipping-form">
          <div class="form-group">
            <label for="name">Nombre Completo</label>
            <input type="text" id="name" v-model="shippingInfo.name" required>
          </div>
          <div class="form-group">
            <label for="address">Dirección de Envío</label>
            <input type="text" id="address" v-model="shippingInfo.address" required>
          </div>
          <div class="form-group">
            <label for="phone">Teléfono de Contacto</label>
            <input type="tel" id="phone" v-model="shippingInfo.phone" required>
          </div>
        </form>

        <h2 class="payment-title">2. Método de Pago</h2>
        <div v-if="formIsValid">
          <p class="payment-subtitle">Completa tu compra de forma segura con PayPal.</p>
          <!-- Botón de Simulación de Compra -->
          <button @click="simulatePurchase" class="btn btn-checkout">Simular Compra Exitosa</button>
          <p v-if="paymentStatus.processing" class="processing-message">Procesando tu pago...</p>
          <p v-if="paymentStatus.error" class="error-message small">{{ paymentStatus.error }}</p>
        </div>
        <div v-else class="validation-prompt">
          <p>Por favor, completa todos los datos de envío para continuar con el pago.</p>
        </div>
      </div>

      <!-- Columna de Resumen del Pedido -->
      <div class="summary-column">
        <h2>Resumen del Pedido</h2>
        <div v-if="cart.items.length > 0" class="cart-summary">
          <div v-for="item in cart.items" :key="item.id" class="summary-item">
            <img :src="item.image" :alt="item.name" class="item-image">
            <div class="item-details">
              <span class="item-name">{{ item.name }} (x{{ item.quantity }})</span>
              <span class="item-price">${{ (item.price * item.quantity).toFixed(2) }}</span>
            </div>
          </div>
          <div class="summary-pricing">
            <div class="summary-line"><span>Subtotal:</span> <span>${{ store.subtotal.toFixed(2) }}</span></div>
            <div v-if="store.appliedCoupon" class="summary-line discount">
              <span>Descuento:</span>
              <span>-${{ store.discount.toFixed(2) }}</span>
            </div>
            <div class="summary-line"><span>IVA (16%):</span> <span>${{ store.iva.toFixed(2) }}</span></div>
            <div class="summary-total">
              <strong>Total:</strong>
              <strong>${{ store.finalTotal.toFixed(2) }}</strong>
            </div>
          </div>
        </div>
        <div v-else>
          <p>Tu carrito está vacío.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { store } from './store';
import Swal from 'sweetalert2';

const router = useRouter();
const loading = ref(true);
const error = ref(null);
const cart = ref({ items: [], total: 0 });
const shippingInfo = ref({ name: '', address: '', phone: '' });
const paymentStatus = ref({ processing: false, error: null });

const formIsValid = computed(() => {
  return shippingInfo.value.name && shippingInfo.value.address && shippingInfo.value.phone;
});

const simulatePurchase = async () => {
  if (!formIsValid.value) return;

  paymentStatus.value = { processing: true, error: null };
  try {
    // Creamos un objeto de "detalles" falso como si PayPal hubiera respondido.
    const simulatedPaymentDetails = {
      id: `PAYID-SIMULATED-${Date.now()}`,
      status: 'COMPLETED'
    };

    const response = await fetch('http://localhost:3000/api/orders/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${store.token}`
      },
      body: JSON.stringify({
        shippingDetails: shippingInfo.value,
        paymentDetails: simulatedPaymentDetails,
        couponCode: store.appliedCoupon ? store.appliedCoupon.code : null,
        // Enviamos el desglose de precios calculado en el frontend
        subtotal: store.subtotal,
        discount: store.discount,
        iva: store.iva
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.message || 'No se pudo crear el pedido en nuestro sistema.');
    }

    const orderData = await response.json();

    // Mostramos la alerta de éxito y redirigimos
    await Swal.fire({
      title: '¡Compra Exitosa!',
      text: `Tu pedido #${orderData.orderId} ha sido procesado correctamente.`,
      icon: 'success',
      confirmButtonText: 'Ver Mis Pedidos'
    });
    router.push('/profile');

  } catch (err) {
    paymentStatus.value.error = `Error al procesar el pago simulado: ${err.message}`;
  } finally {
    paymentStatus.value.processing = false;
  }
};

onMounted(async () => {
  if (!store.isLoggedIn) {
    router.push('/login');
    return;
  }

  try {
    await store.fetchCart();
    await store.fetchProfile();
    cart.value = { items: store.cart, total: store.finalTotal }; // Usamos el total final del store
    // Nos aseguramos de que el perfil exista antes de usarlo
    if (store.profile) {
      shippingInfo.value.name = store.profile.name || '';
      shippingInfo.value.address = store.profile.address || '';
      shippingInfo.value.phone = store.profile.phone || '';
    }
  } catch (err) {
    error.value = `Error al cargar los datos: ${err.message}`;
  } finally {
    loading.value = false;
  }
});

// El watch ya no es necesario porque no dependemos de los botones de PayPal
</script>

<style scoped>
.page-container { padding-top: 2rem; min-height: 80vh; }
.page-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.8rem; color: #2563EB; margin-bottom: 2rem; }
.checkout-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 3rem; }
.form-column h2 { font-family: 'Pacifico', cursive; color: #1F2937; margin-bottom: 1.5rem; }
.shipping-form { background: #fff; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
.form-group { margin-bottom: 1.5rem; }
.form-group label { display: block; font-weight: bold; margin-bottom: 0.5rem; }
.form-group input { width: 100%; padding: 0.8rem; border: 1px solid #D1D5DB; border-radius: 8px; font-size: 1rem; }
.payment-title { margin-top: 3rem; }
.payment-subtitle { color: #4B5563; margin-bottom: 1.5rem; }
.validation-prompt { background-color: #FEF2F2; color: #991B1B; padding: 1rem; border-radius: 8px; border: 1px solid #FCA5A5; }
.processing-message { text-align: center; color: #2563EB; font-weight: bold; }
.summary-column { background: #F9FAFB; padding: 2rem; border-radius: 12px; }
.summary-column h2 { font-family: 'Pacifico', cursive; color: #1F2937; margin-bottom: 1.5rem; }
.summary-item { display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; }
.item-image { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; }
.item-details { flex-grow: 1; display: flex; justify-content: space-between; }
.item-name { color: #374151; }
.item-price { font-weight: 500; }
.summary-pricing { margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #E5E7EB; }
.summary-line { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
.summary-line.discount { color: var(--color-success); }
.summary-total { margin-top: 1rem; padding-top: 0.5rem; border-top: 1px solid #ddd; display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: bold; }
.btn-checkout { width: 100%; margin-top: 1rem; font-size: 1.2rem; }
@media (max-width: 992px) { .checkout-layout { grid-template-columns: 1fr; } .summary-column { order: -1; margin-bottom: 2rem; } }
</style>