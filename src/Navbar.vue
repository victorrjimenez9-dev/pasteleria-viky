<template>
  <header class="navbar-container">
    <nav class="container">
      <RouterLink to="/" class="logo">Pastelería Viky</RouterLink>

      <!-- Menú para Escritorio -->
      <div class="desktop-nav">
        <div class="nav-links">
          <RouterLink to="/menu" class="nav-button">Menú</RouterLink>
          <RouterLink to="/about" class="nav-button">Nosotros</RouterLink>
          <RouterLink to="/cake-builder" class="nav-button">Crea tu Pastel</RouterLink>
          <RouterLink to="/contact" class="nav-button">Contacto</RouterLink>
        </div>
      </div>

      <!-- Acciones y Menú Móvil -->
      <div class="nav-actions-and-mobile">
        <div class="nav-actions">
        <!-- Interruptor de Modo Oscuro -->
        <div class="dark-mode-toggle">
          <label for="darkModeSwitch" class="switch-label">
            <input type="checkbox" id="darkModeSwitch" :checked="store.isDarkMode" @change="store.toggleDarkMode()">
            <span class="slider"></span>
          </label>
        </div>

        <RouterLink to="/cart" class="cart-link">
          <i class="fas fa-shopping-cart"></i>
          <span v-if="store.cartCount > 0" class="cart-badge">{{ store.cartCount }}</span>
        </RouterLink>

        <div v-if="store.isLoggedIn" class="user-menu-container">
          <button @click="toggleDropdown" class="user-icon-button">
            <i class="fas fa-user-circle"></i>
          </button>
          <div v-if="isDropdownOpen" class="user-dropdown">
            <div class="dropdown-header">
              Hola, {{ store.user.name }}
            </div>
            <RouterLink to="/profile" @click="closeDropdown">Mi Perfil</RouterLink>
            <a @click="handleLogout">Cerrar Sesión</a>
          </div>
        </div>

        <RouterLink v-else to="/login" class="btn btn-sm">Iniciar Sesión</RouterLink>
        </div>

        <!-- Botón de Hamburguesa para Móvil -->
        <button @click="toggleMobileMenu" class="mobile-menu-toggle">
          <i :class="isMobileMenuOpen ? 'fas fa-times' : 'fas fa-bars'"></i>
        </button>
      </div>
    </nav>

    <!-- Menú Desplegable para Móvil -->
    <div v-if="isMobileMenuOpen" class="mobile-nav-menu">
      <RouterLink to="/menu" @click="closeMobileMenu">Menú</RouterLink>
      <RouterLink to="/cake-builder" @click="closeMobileMenu">Crea tu Pastel</RouterLink>
      <RouterLink to="/about" @click="closeMobileMenu">Nosotros</RouterLink>
      <RouterLink to="/contact" @click="closeMobileMenu">Contacto</RouterLink>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { store } from './store';

const router = useRouter();
const isDropdownOpen = ref(false);
const isMobileMenuOpen = ref(false);

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
};

const closeDropdown = () => {
  isDropdownOpen.value = false;
};

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false;
};

const handleLogout = () => {
  store.logout();
  closeDropdown();
  router.push('/');
};
</script>

<style scoped>
.navbar-container { background: var(--color-surface); box-shadow: 0 2px 10px rgba(0,0,0,0.08); padding: 1rem 0; position: sticky; top: 0; z-index: 1000; border-bottom: 1px solid var(--color-border); }
.container { display: flex; justify-content: space-between; align-items: center; }
.logo { font-family: 'Pacifico', cursive; font-size: 1.8rem; color: var(--color-text-primary); text-decoration: none; z-index: 10; }
.desktop-nav { display: flex; align-items: center; gap: 1.5rem; }
.nav-links { display: flex; gap: 1.5rem; }
.nav-links a { text-decoration: none; font-weight: bold; font-size: 1rem; transition: all 0.3s ease; padding: 0.5rem 1rem; border-radius: 9999px; }

/* Estilo para botones secundarios (Menú, Nosotros, Contacto) */
.nav-button {
  color: var(--color-accent);
  border: 2px solid var(--color-accent);
}
.nav-button:hover, .nav-button.router-link-exact-active {
  background-color: var(--color-accent);
  color: white;
}
.nav-actions-and-mobile { display: flex; align-items: center; gap: 1.5rem; }
.nav-actions { display: flex; align-items: center; gap: 1.5rem; }
.cart-link { position: relative; font-size: 1.5rem; color: var(--color-text-secondary); }
.cart-badge { position: absolute; top: -5px; right: -10px; background: var(--color-accent); color: white; border-radius: 50%; width: 20px; height: 20px; font-size: 0.8rem; display: flex; align-items: center; justify-content: center; }
.user-menu-container { position: relative; }
.user-icon-button { background: none; border: none; font-size: 1.8rem; color: var(--color-text-secondary); cursor: pointer; padding: 0; }
.user-dropdown { position: absolute; top: 140%; right: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); width: 200px; overflow: hidden; }
.user-dropdown a { display: block; padding: 0.8rem 1.2rem; text-decoration: none; color: var(--color-text-primary); cursor: pointer; }
.user-dropdown a:hover { background: var(--color-background); }
.dropdown-header { padding: 1rem 1.2rem; font-weight: bold; color: var(--color-text-primary); border-bottom: 1px solid var(--color-border); }
.mobile-menu-toggle { display: none; background: none; border: none; font-size: 1.5rem; color: var(--color-text-primary); cursor: pointer; z-index: 10; }
.mobile-nav-menu { display: none; flex-direction: column; background: var(--color-surface); position: absolute; top: 100%; left: 0; width: 100%; box-shadow: 0 8px 16px rgba(0,0,0,0.1); border-top: 1px solid var(--color-border); }
.mobile-nav-menu a { padding: 1rem 1.5rem; text-decoration: none; color: var(--color-text-primary); font-weight: bold; border-bottom: 1px solid var(--color-border); }
.mobile-nav-menu a:last-child { border-bottom: none; }
.mobile-nav-menu a:hover { background: var(--color-background); color: var(--color-accent); }

/* Estilos para el Toggle de Modo Oscuro */
.dark-mode-toggle { display: flex; align-items: center; }
.switch-label { position: relative; display: inline-block; width: 50px; height: 26px; }
.switch-label input { opacity: 0; width: 0; height: 0; }
.slider {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 26px;
}
.slider:before {
  position: absolute;
  content: "";
  height: 20px;
  width: 20px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}
input:checked + .slider { background-color: var(--color-accent); }
input:checked + .slider:before { transform: translateX(24px); }

@media (max-width: 768px) {
  .desktop-nav { display: none; }
  .mobile-menu-toggle { display: block; }
  .mobile-nav-menu { display: flex; }
  .logo { font-size: 1.5rem; }
  .nav-actions .btn { display: none; } /* Ocultar botón de login grande */
}
</style>