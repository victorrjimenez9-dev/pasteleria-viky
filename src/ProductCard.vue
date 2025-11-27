<template>
  <div class="product-card">
    <img :src="product.image" :alt="product.name" class="product-image">
    <div class="product-info">
      <h3>{{ product.name }}</h3>
      <p class="product-description">{{ product.description }}</p>
      <div class="product-footer">
        <p class="product-price">${{ product.price.toFixed(2) }}</p>
        <button @click="store.addToCart(product)" class="btn-add-to-cart">Agregar</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { store } from './store';
defineProps({
  product: {
    type: Object,
    required: true
  }
});
</script>

<style scoped>
.product-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px
 12px rgba(0,0,0,0.08);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0,0,0,0.12);
}

.product-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.product-info { padding: 1rem; display: flex; flex-direction: column; flex-grow: 1; }
.product-info h3 { margin: 0 0 0.5rem; font-size: 1.25rem; color: #3D2B1F; }
.product-description { font-size: 0.9rem; color: #7D6E63; flex-grow: 1; margin-bottom: 1rem; }
.product-footer { display: flex; justify-content: space-between; align-items: center; }
.product-price { font-size: 1.2rem; font-weight: bold; color: #FF8A65; margin: 0; }
.btn-add-to-cart {
  border: none;
  background-color: #FF8A65;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 20px;
  cursor: pointer;
  transition: background-color 0.3s;
}
.btn-add-to-cart:hover { background-color: #FF7043; }
</style>