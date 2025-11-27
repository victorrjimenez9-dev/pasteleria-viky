<template>
  <div class="container page-container">
    <h1 class="page-title">Mi Perfil</h1>

    <div class="profile-tabs">
      <button @click="activeTab = 'data'" :class="{ active: activeTab === 'data' }">Mis Datos</button>
      <button @click="activeTab = 'orders'" :class="{ active: activeTab === 'orders' }">Mis Pedidos</button>
    </div>

    <!-- Pestaña de Datos Personales -->
    <div v-if="activeTab === 'data'" class="tab-content">
      <form @submit.prevent="updateProfile" class="profile-form">
        <div class="form-group">
          <label for="name">Nombre Completo</label>
          <input type="text" id="name" v-model="profile.name" required>
        </div>
        <div class="form-group">
          <label for="email">Correo Electrónico</label>
          <input type="email" id="email" v-model="profile.email" required>
        </div>
        <div class="form-group">
          <label for="phone">Teléfono</label>
          <input type="tel" id="phone" v-model="profile.phone" placeholder="Ej. 55 1234 5678">
        </div>
        <div class="form-group">
          <label for="address">Dirección de Envío</label>
          <textarea id="address" v-model="profile.address" rows="3" placeholder="Tu calle, número, colonia, etc."></textarea>
        </div>
        <button type="submit" class="btn">Guardar Cambios</button>
      </form>
    </div>

    <!-- Pestaña de Pedidos -->
    <div v-if="activeTab === 'orders'" class="tab-content">
      <ClientDashboardView />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { store } from './store';
import ClientDashboardView from './ClientDashboardView.vue'; // Reutilizamos la vista de pedidos
import Swal from 'sweetalert2';

const activeTab = ref('data');
const profile = ref({
  name: '',
  email: '',
  phone: '',
  address: ''
});

const fetchProfile = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/profile', {
      headers: { 'Authorization': `Bearer ${store.token}` }
    });
    if (!response.ok) throw new Error('No se pudo cargar el perfil.');
    const data = await response.json();
    profile.value = data;
    // También actualizamos el nombre en el store por si cambia
    store.user.name = data.name; 
  } catch (error) {
    Swal.fire({
      title: 'Error',
      text: error.message,
      icon: 'error',
      confirmButtonText: 'Entendido'
    });
  }
};

const updateProfile = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${store.token}`
      },
      body: JSON.stringify(profile.value)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Error al actualizar.');
    
    Swal.fire({
      title: '¡Éxito!',
      text: 'Tu perfil ha sido actualizado correctamente.',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    });
    fetchProfile(); // Recargamos los datos
  } catch (error) {
    Swal.fire({
      title: 'Error',
      text: error.message,
      icon: 'error'
    });
  }
};

onMounted(fetchProfile);
</script>

<style scoped>
.page-container { padding-top: 2rem; }
.page-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.8rem; color: #2563EB; margin-bottom: 2rem; }

.profile-tabs {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2rem;
  border-bottom: 2px solid #D1D5DB;
}
.profile-tabs button {
  background: none;
  border: none;
  padding: 1rem 1.5rem;
  font-size: 1.2rem;
  font-weight: 600;
  color: #4B5563;
  cursor: pointer;
  border-bottom: 4px solid transparent;
  transition: all 0.3s ease;
}
.profile-tabs button.active {
  color: #2563EB;
  border-bottom-color: #2563EB;
}

.tab-content {
  background: #fff;
  padding: 2.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
}

.profile-form { max-width: 600px; margin: 0 auto; }
.form-group { margin-bottom: 1.5rem; }
.form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: #1F2937; }
.form-group input, .form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #D1D5DB;
  border-radius: 8px;
  font-size: 1rem;
}
.btn { width: 100%; font-size: 1.1rem; }
</style>