import { createRouter, createWebHistory } from 'vue-router';
import HomeView from './HomeView.vue';
import MenuView from './MenuView.vue';
import ProductDetailView from './ProductDetailView.vue';
import CartView from './CartView.vue';
import LoginView from './LoginView.vue';
import RegisterView from './RegisterView.vue';
import ProfileView from './ProfileView.vue';
import AboutView from './AboutView.vue';
import ContactView from './ContactView.vue';
import CheckoutView from './CheckoutView.vue';
import OrderDetailView from './OrderDetailView.vue';
import CakeBuilderView from './CakeBuilderView.vue'; // Importamos la nueva vista

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/menu',
    name: 'menu',
    component: MenuView,
  },
  {
    path: '/product/:id',
    name: 'product-detail',
    component: ProductDetailView,
  },
  {
    path: '/cart',
    name: 'cart',
    component: CartView,
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
  },
  {
    path: '/profile',
    name: 'profile',
    component: ProfileView,
  },
  {
    path: '/about',
    name: 'about',
    component: AboutView,
  },
  {
    path: '/contact',
    name: 'contact',
    component: ContactView,
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: CheckoutView,
  },
  {
    path: '/order/:id',
    name: 'order-detail',
    component: OrderDetailView,
  },
  // --- RUTA AÑADIDA ---
  // Aquí registramos la ruta para el constructor de pasteles.
  {
    path: '/cake-builder',
    name: 'cake-builder',
    component: CakeBuilderView,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // Añadimos scrollBehavior para que la página suba al cambiar de ruta
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  },
});

export default router;