<template>
  <div class="container page-container">
    <h1 class="page-title">Tu Carrito de Compras</h1> 
    <div v-if="store.cart.length === 0" class="empty-cart">
      <p>Tu carrito está vacío. ¡Añade algunas delicias!</p>
      <RouterLink to="/menu" class="btn">Ir al Menú</RouterLink>
    </div>
    <div v-else class="cart-content">
      <div class="cart-items">
        <div v-for="item in store.cart" :key="item.id" class="cart-item">
          <img :src="item.image" :alt="item.name" class="item-image">
          <div class="item-details">
            <h3>{{ item.name }}</h3>
            <!-- Mostrar descripción para pasteles personalizados -->
            <p v-if="item.is_custom" class="item-description">{{ item.custom_description }}</p>
            <p class="item-price">${{ parseFloat(item.price).toFixed(2) }}</p>
          </div>
          <div class="item-actions">
            <label :for="`quantity-${item.id}`">Cant:</label> 
            <input
              type="number"
              :id="`quantity-${item.id}`"
              min="1"
              :value="item.quantity"
              @input="updateQuantity(item.productId || item.id, parseInt($event.target.value))"
              class="item-quantity"
            >
            <button @click="store.removeFromCart(item.id)" class="btn-remove">Eliminar</button>
          </div>
          <p class="item-subtotal">${{ (item.price * item.quantity).toFixed(2) }}</p>
        </div>
      </div>
      <div class="cart-summary">
        <h2>Resumen del Pedido</h2>
        
        <!-- Formulario de Cupón -->
        <div class="coupon-form">
          <input type="text" v-model="couponCode" placeholder="¿Tienes un cupón?">
          <button @click="applyCoupon" class="btn btn-sm">Aplicar</button>
        </div>
        <p v-if="couponMessage" :class="couponStatusIsSuccess ? 'success-message' : 'error-message'">
          {{ couponMessage }}
        </p>

        <!-- Desglose de Precios -->
        <div class="summary-line">
          <span>Subtotal:</span>
          <span>${{ store.subtotal.toFixed(2) }}</span>
        </div>
        <div v-if="store.appliedCoupon" class="summary-line discount">
          <span>Descuento ({{ store.appliedCoupon.code }}): 
            <button @click="removeCoupon" class="btn-remove-coupon">Quitar</button>
          </span>
          <span>-${{ store.discount.toFixed(2) }}</span>
        </div>
        <div class="summary-line">
          <span>IVA (16%):</span>
          <span>${{ store.iva.toFixed(2) }}</span>
        </div>
        <div class="summary-line total">
          <span>Total:</span>
          <span>${{ store.finalTotal.toFixed(2) }}</span>
        </div>
        <button @click="handleCheckout" class="btn btn-checkout">Confirmar Compra</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { store } from './store';
import Swal from 'sweetalert2';

const router = useRouter();
const couponCode = ref('');
const couponMessage = ref('');
const couponStatusIsSuccess = ref(false);

const applyCoupon = async () => {
  const result = await store.applyCoupon(couponCode.value);
  couponMessage.value = result.message;
  couponStatusIsSuccess.value = result.success;
};

const updateQuantity = (productId, quantity) => {
  if (quantity > 0) {
    store.updateQuantity(productId, quantity);
  }
};

const removeCoupon = () => {
  store.removeCoupon();
  couponCode.value = '';
  couponMessage.value = '';
};

const handleCheckout = async () => {
  // Redirigir al usuario a la nueva vista de Checkout
  router.push('/checkout');
};

onMounted(() => {
  store.fetchCart(); // Asegurarse de que el carrito está sincronizado al visitar la página
});
</script>

<style scoped>
.page-container { padding-top: 2rem; min-height: 70vh; }
.page-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.5rem; color: #5D4037; margin-bottom: 2.5rem; }
.empty-cart { text-align: center; font-size: 1.2rem; color: #7D6E63; }
.empty-cart .btn { margin-top: 1.5rem; }
.cart-content { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; align-items: flex-start; }
.cart-item { display: grid; grid-template-columns: 100px 1fr auto auto; gap: 1rem; align-items: center; background: #fff; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.item-image { width: 100px; height: 100px; object-fit: cover; border-radius: 6px; }
.item-details h3 { margin: 0 0 0.5rem; font-size: 1.1rem; color: #3D2B1F; }
.item-price { margin: 0; color: #8D6E63; }
.item-description { font-size: 0.85rem; color: #7D6E63; margin-top: 0.5rem; font-style: italic; }
.item-actions { display: flex; align-items: center; gap: 0.5rem; }
.item-quantity { width: 50px; padding: 0.3rem; text-align: center; border: 1px solid #ddd; border-radius: 4px; }
.btn-remove { background: none; border: none; color: #E57373; cursor: pointer; font-weight: bold; }
.item-subtotal { font-weight: bold; color: #5D4037; font-size: 1.1rem; justify-self: end; }
.cart-summary { background: var(--color-surface); padding: 2rem; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); position: sticky; top: 2rem; }
.cart-summary h2 { text-align: center; font-family: 'Pacifico', cursive; color: #5D4037; margin-top: 0; margin-bottom: 1.5rem; }
.coupon-form { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.coupon-form input { flex-grow: 1; border: 1px solid var(--color-border); padding: 0.5rem; border-radius: 4px; }
.success-message { color: var(--color-success); font-size: 0.9rem; text-align: center; }
.error-message { color: var(--color-error); font-size: 0.9rem; text-align: center; }
.summary-line { display: flex; justify-content: space-between; margin-bottom: 1rem; font-size: 1.1rem; }
.summary-line.discount { color: var(--color-success); }
.btn-remove-coupon { background: none; border: none; color: var(--color-error); font-size: 0.8rem; cursor: pointer; padding: 0 0.5rem; }
.summary-line.total { font-weight: bold; font-size: 1.3rem; color: #3D2B1F; border-top: 1px solid #eee; padding-top: 1rem; margin-top: 1rem; }
.btn-checkout { width: 100%; margin-top: 1rem; font-size: 1.2rem; }

@media (max-width: 992px) {
  .cart-content { grid-template-columns: 1fr; }
  .cart-summary { position: static; /* Para que no se quede pegado en móvil */ }
}
@media (max-width: 576px) {
  .cart-item { grid-template-columns: 1fr; text-align: center; }
  .item-image { margin: 0 auto 1rem; }
  .item-actions { justify-content: center; }
  .item-subtotal { justify-self: center; margin-top: 0.5rem; }
}
</style>