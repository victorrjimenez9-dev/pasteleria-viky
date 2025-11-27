<template>
  <div class="container page-container">
    <h1 class="page-title">Iniciar Sesión</h1>
    <div class="login-form" v-if="!store.isLoggedIn">
      <p class="subtitle">Ingresa a tu cuenta para un proceso de compra más rápido.</p>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="email">Correo Electrónico</label>
          <input type="email" id="email" v-model="email" placeholder="tu@email.com" required>
        </div>
        <div class="form-group">
          <label for="password">Contraseña</label>
          <input type="password" id="password" v-model="password" placeholder="Tu contraseña" required>
        </div>
        <button type="submit" class="btn">Ingresar</button>
      </form>
      <div class="register-prompt">
        ¿No tienes una cuenta? <RouterLink to="/register">Regístrate aquí</RouterLink>.
      </div>
    </div>
    <div v-else class="welcome-message">
      <h2>¡Bienvenido de nuevo, {{ store.user.name }}!</h2>
      <p>Ya has iniciado sesión. ¿Listo para un postre?</p>
      <button @click="handleLogout" class="btn">Cerrar Sesión</button>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { store } from './store';

const email = ref('');
const password = ref('');

const router = useRouter();

const handleLogin = () => {
  fetch('http://localhost:3000/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: email.value, password: password.value }),
  })
  .then(res => res.json())
  .then(data => {
    if (data.token) { // Login exitoso
      store.login(data.user, data.token);
      router.push('/');
    } else {
      alert(data.message || 'Error en el inicio de sesión');
    }
  })
  .catch(err => console.error('Error de login:', err));
};

const handleLogout = () => {
  store.logout();
};
</script>

<style scoped>
.page-container { padding-top: 2rem; min-height: 70vh; text-align: center; }
.page-title { font-family: 'Pacifico', cursive; font-size: 2.5rem; color: #5D4037; margin-bottom: 0.5rem; }
.subtitle { color: #7D6E63; margin-bottom: 3rem; font-size: 1.1rem; }
.login-form { max-width: 400px; margin: 0 auto; background: #fff; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: left; }
.form-group { margin-bottom: 1.5rem; }
.form-group label { display: block; margin-bottom: 0.5rem; font-weight: bold; color: #5D4037; }
.form-group input { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 5px; font-size: 1rem; }
.btn { width: 100%; font-size: 1.1rem; }
.welcome-message {
  max-width: 500px;
  margin: 2rem auto;
}
.welcome-message h2 {
  color: #5D4037;
}
.welcome-message .btn {
  margin-top: 1.5rem;
  width: auto;
  padding: 0.8rem 2rem;
}
.register-prompt { margin-top: 1.5rem; text-align: center; color: #7D6E63; }
.register-prompt a { color: #8D6E63; font-weight: bold; }
</style>