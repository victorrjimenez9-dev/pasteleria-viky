<template>
  <div class="container page-container">
    <h1 class="page-title">Crear una Cuenta</h1>
    <div class="register-form">
      <p class="subtitle">Regístrate para disfrutar de una experiencia de compra más fluida.</p>
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="name">Nombre Completo</label>
          <input type="text" id="name" v-model="name" placeholder="Tu nombre y apellido" required>
        </div>
        <div class="form-group">
          <label for="email">Correo Electrónico</label>
          <input type="email" id="email" v-model="email" placeholder="tu@email.com" required>
        </div>
        <div class="form-group">
          <label for="password">Contraseña</label>
          <input type="password" id="password" v-model="password" placeholder="Crea una contraseña segura" required>
        </div>
        <div class="form-group">
          <label for="phone">Teléfono (Opcional)</label>
          <input type="tel" id="phone" v-model="phone" placeholder="Tu número de contacto">
        </div>
        <div class="form-group">
          <label for="address">Dirección (Opcional)</label>
          <textarea id="address" v-model="address" rows="3" placeholder="Tu dirección para envíos"></textarea>
        </div>
        <button type="submit" class="btn">Registrarse</button>
      </form>
      <div class="login-prompt">
        ¿Ya tienes una cuenta? <RouterLink to="/login">Inicia sesión aquí</RouterLink>.
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';

const name = ref('');
const email = ref('');
const password = ref('');
const phone = ref('');
const address = ref('');
const router = useRouter();

const handleRegister = () => {
  fetch('http://localhost:3000/api/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: name.value,
      email: email.value,
      password: password.value,
      phone: phone.value,
      address: address.value
    }),
  })
  .then(res => res.json())
  .then(data => {
    if (data.userId) {
      Swal.fire({
        title: '¡Registro Exitoso!',
        text: 'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.',
        icon: 'success',
        confirmButtonText: 'Ir a Iniciar Sesión'
      });
      router.push('/login');
    } else {
      Swal.fire({
        title: 'Error en el Registro',
        text: data.message || 'No se pudo completar el registro. Por favor, inténtalo de nuevo.',
        icon: 'error',
        confirmButtonText: 'Entendido'
      });
    }
  })
  .catch(err => {
    console.error('Error de registro:', err);    
    Swal.fire('Error Inesperado', 'Ocurrió un problema al conectar con el servidor. Revisa la consola para más detalles.', 'error');
  });
};
</script>

<style scoped>
.page-container { padding-top: 2rem; min-height: 70vh; text-align: center; }
.page-title { font-family: 'Pacifico', cursive; font-size: 2.8rem; color: #2563EB; margin-bottom: 0.5rem; }
.subtitle { color: #4B5563; margin-bottom: 3rem; font-size: 1.1rem; }
.register-form { max-width: 450px; margin: 0 auto; background: #fff; padding: 2.5rem; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); text-align: left; }
.form-group { margin-bottom: 1.5rem; }
.form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: #1F2937; }
.form-group input, .form-group textarea { width: 100%; padding: 0.85rem; border: 1px solid #D1D5DB; border-radius: 8px; font-size: 1rem; }
.btn { width: 100%; font-size: 1.1rem; }
.login-prompt { margin-top: 1.5rem; text-align: center; color: #4B5563; }
.login-prompt a { color: #2563EB; font-weight: bold; }
</style>