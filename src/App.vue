<template>
  <div id="sweet-cake-app">
    <Navbar /> <!-- Ahora usamos el nuevo componente Navbar -->
    <main class="main-content">
      <RouterView />
    </main>
    <Footer />
    <ChatbotWidget /> <!-- ¡Aquí está! Añadimos el chatbot -->
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import { store } from './store';
import Navbar from './Navbar.vue';
import Footer from './Footer.vue';
import ChatbotWidget from './components/ChatbotWidget.vue'; // 1. Importamos el componente

// Al montar la aplicación, nos aseguramos de que el tema correcto esté aplicado
onMounted(() => {
  store.applyDarkMode();
});
</script>

<style>
/* Estos estilos aseguran que el footer se mantenga abajo */
#sweet-cake-app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.main-content {
  flex-grow: 1;
}
</style>