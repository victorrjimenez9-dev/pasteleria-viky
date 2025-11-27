import { reactive, computed } from 'vue';

const API_URL = 'http://localhost:3000/api'; // URL de tu backend

export const store = reactive({
  // Estado de autenticación
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,

  // Estado del modo oscuro
  isDarkMode: localStorage.getItem('darkMode') === 'true',

  // Estado del carrito
  cart: [],
  // Estado del cupón
  appliedCoupon: null,
  discount: 0,


  // Estado del perfil de usuario
  profile: null,

  // --- ACCIONES DE AUTENTICACIÓN ---
  login(userData, token) {
    this.user = userData;
    this.token = token;
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
    this.fetchCart(); // Al iniciar sesión, cargamos el carrito desde la BD
  },

  logout() {
    this.user = null;
    this.token = null;
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    this.cart = []; // Limpiamos el carrito local al cerrar sesión
    this.profile = null; // Limpiamos el perfil
    this.appliedCoupon = null; // Limpiamos el cupón
    this.discount = 0;
  },

  // --- ACCIONES DE MODO OSCURO ---
  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('darkMode', this.isDarkMode);
    this.applyDarkMode();
  },

  applyDarkMode() {
    const action = this.isDarkMode ? 'add' : 'remove';
    document.body.classList[action]('dark-mode');
  },

  // --- ACCIONES DE PERFIL ---
  async fetchProfile() {
    if (!this.token) return;
    try {
      const response = await fetch(`${API_URL}/profile`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      if (!response.ok) {
        // Si falla, no lanzamos un error que detenga todo, solo lo registramos.
        console.error('No se pudo cargar el perfil del usuario.');
        return; // Salimos de la función.
      }
      this.profile = await response.json();
    } catch (error) {
      console.error('Error de red al cargar el perfil:', error);
    }
  },

  // --- ACCIONES DEL CARRITO ---
  async fetchCart() {
    if (!this.token) return;
    try {
      const response = await fetch(`${API_URL}/cart`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      if (response.ok) {
        this.cart = await response.json();
      }
    } catch (error) {
      console.error('Error al cargar el carrito:', error);
    }
  },

  async addToCart(product, quantity = 1) {
    if (!this.token) return; // La validación y alerta se hacen en el componente
    try {
      const response = await fetch(`${API_URL}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify({ productId: product.id, quantity: quantity })
      });
      if (!response.ok) throw new Error('No se pudo agregar el producto.');
      await this.fetchCart(); // Recargamos el carrito para ver los cambios
    } catch (error) {
      console.error('Error al agregar al carrito:', error.message);
    }
  },

  async addCustomCakeToCart(cakeData) {
    if (!this.token) return;
    try {
      const response = await fetch(`${API_URL}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        // Enviamos un objeto que indica que es un producto personalizado
        body: JSON.stringify({ isCustom: true, cake: cakeData })
      });
      if (!response.ok) throw new Error('No se pudo agregar el pastel personalizado.');
      await this.fetchCart(); // Recargamos el carrito para mantener la consistencia con la BD
    } catch (error) {
      console.error('Error al agregar pastel personalizado:', error.message);
    }
  },

  async updateQuantity(productId, quantity) {
    if (!this.token) return;
    try {
      await fetch(`${API_URL}/cart/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify({ productId, quantity })
      });
      this.fetchCart();
    } catch (error) {
      console.error('Error al actualizar cantidad:', error);
    }
  },

  async removeFromCart(productId) {
    if (!this.token) return;
    try {
      await fetch(`${API_URL}/cart/remove/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      this.fetchCart();
    } catch (error) {
      console.error('Error al eliminar del carrito:', error);
    }
  },

  // --- ACCIONES DE CUPONES ---
  async applyCoupon(code) {
    if (!this.token) return;
    try {
      const response = await fetch(`${API_URL}/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify({ code })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Error al aplicar el cupón.');
      }
      
      this.appliedCoupon = data;
      // Calculamos el descuento
      if (data.discount_type === 'percentage') {
        this.discount = (this.cartTotal * data.value) / 100;
      } else { // 'fixed'
        this.discount = data.value;
      }
      return { success: true, message: '¡Cupón aplicado con éxito!' };
    } catch (error) {
      this.removeCoupon(); // Si falla, limpiamos cualquier cupón previo
      return { success: false, message: error.message };
    }
  },

  removeCoupon() {
    this.appliedCoupon = null;
    this.discount = 0;
  },

  clearCart() {
    // Esta función es llamada después de un pedido exitoso
    this.cart = [];
    this.removeCoupon(); // También limpiamos el cupón
  },

  // --- GETTERS COMPUTADOS ---
  cartCount: computed(() => {
    return store.cart.reduce((total, item) => total + (item.quantity || 0), 0);
  }),

  subtotal: computed(() => {
    return store.cart.reduce((total, item) => total + (item.price || 0) * (item.quantity || 0), 0);
  }),

  iva: computed(() => {
    // Calcula el IVA sobre el subtotal después del descuento
    const taxableAmount = Math.max(0, store.subtotal - store.discount);
    return taxableAmount * 0.16; // Asumimos una tasa de IVA del 16%
  }),

  finalTotal: computed(() => {
    return Math.max(0, store.subtotal - store.discount + store.iva);
  }),

  isLoggedIn: computed(() => {
    return !!store.token;
  })
});