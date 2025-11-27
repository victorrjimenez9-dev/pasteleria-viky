<template>
  <div class="container page-container">
    <h1 class="page-title">Crea tu Pastel Personalizado</h1>
    <p class="subtitle">Diseña el pastel de tus sueños, paso a paso.</p>

    <div class="builder-layout">
      <!-- Columna del Stepper -->
      <div class="stepper-column">
        <div class="step" :class="{ active: currentStep === 1, completed: currentStep > 1 }">
          <div class="step-number">1</div>
          <div class="step-title">Tamaño</div>
        </div>
        <div class="step" :class="{ active: currentStep === 2, completed: currentStep > 2 }">
          <div class="step-number">2</div>
          <div class="step-title">Bizcocho</div>
        </div>
        <div class="step" :class="{ active: currentStep === 3, completed: currentStep > 3 }">
          <div class="step-number">3</div>
          <div class="step-title">Relleno</div>
        </div>
        <div class="step" :class="{ active: currentStep === 4, completed: currentStep > 4 }">
          <div class="step-number">4</div>
          <div class="step-title">Cobertura</div>
        </div>
        <div class="step" :class="{ active: currentStep === 5, completed: currentStep > 5 }">
          <div class="step-number">5</div>
          <div class="step-title">Mensaje</div>
        </div>
      </div>

      <!-- Columna de Opciones -->
      <div class="options-column">
        <!-- Paso 1: Tamaño -->
        <div v-if="currentStep === 1">
          <h2>Elige el tamaño</h2>
          <div class="options-grid">
            <div v-for="option in options.sizes" :key="option.name" class="option-card" :class="{ selected: cake.size.name === option.name }" @click="selectOption('size', option)">
              <h3>{{ option.name }}</h3>
              <p>+${{ option.price.toFixed(2) }}</p>
            </div>
          </div>
        </div>

        <!-- Paso 2: Bizcocho -->
        <div v-if="currentStep === 2">
          <h2>Elige el sabor del bizcocho</h2>
          <div class="options-grid">
            <div v-for="option in options.sponges" :key="option.name" class="option-card" :class="{ selected: cake.sponge.name === option.name }" @click="selectOption('sponge', option)">
              <h3>{{ option.name }}</h3>
              <p>+${{ option.price.toFixed(2) }}</p>
            </div>
          </div>
        </div>

        <!-- Paso 3: Relleno -->
        <div v-if="currentStep === 3">
          <h2>Elige el relleno</h2>
          <div class="options-grid">
            <div v-for="option in options.fillings" :key="option.name" class="option-card" :class="{ selected: cake.filling.name === option.name }" @click="selectOption('filling', option)">
              <h3>{{ option.name }}</h3>
              <p>+${{ option.price.toFixed(2) }}</p>
            </div>
          </div>
        </div>

        <!-- Paso 4: Cobertura -->
        <div v-if="currentStep === 4">
          <h2>Elige la cobertura</h2>
          <div class="options-grid">
            <div v-for="option in options.toppings" :key="option.name" class="option-card" :class="{ selected: cake.topping.name === option.name }" @click="selectOption('topping', option)">
              <h3>{{ option.name }}</h3>
              <p>+${{ option.price.toFixed(2) }}</p>
            </div>
          </div>
        </div>

        <!-- Paso 5: Mensaje -->
        <div v-if="currentStep === 5">
          <h2>Añade un mensaje (opcional)</h2>
          <textarea v-model="cake.message" rows="3" placeholder="Ej: ¡Feliz Cumpleaños, Ana!"></textarea>
        </div>

        <!-- Navegación de Pasos -->
        <div class="step-navigation">
          <button v-if="currentStep > 1" @click="prevStep" class="btn btn-secondary">Anterior</button>
          <button v-if="currentStep < 5" @click="nextStep" class="btn" :disabled="!isStepComplete">Siguiente</button>
        </div>
      </div>

      <!-- Columna de Resumen y Precio -->
      <div class="summary-column">
        <h2>Tu Creación</h2>
        <div class="summary-details">
          <p><strong>Tamaño:</strong> {{ cake.size.name || '...' }}</p>
          <p><strong>Bizcocho:</strong> {{ cake.sponge.name || '...' }}</p>
          <p><strong>Relleno:</strong> {{ cake.filling.name || '...' }}</p>
          <p><strong>Cobertura:</strong> {{ cake.topping.name || '...' }}</p>
          <p v-if="cake.message"><strong>Mensaje:</strong> "{{ cake.message }}"</p>
        </div>
        <div class="summary-price">
          <p>Precio Total</p>
          <span>${{ totalPrice.toFixed(2) }}</span>
        </div>
        <button @click="handleAddToCart" class="btn btn-add-cart" :disabled="!isCakeComplete">
          Añadir al Carrito
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { store } from './store';
import Swal from 'sweetalert2';
import { useRouter } from 'vue-router';

const router = useRouter();
const currentStep = ref(1);

const options = {
  sizes: [
    { name: '10 Porciones', price: 20.00 },
    { name: '20 Porciones', price: 35.00 },
    { name: '30 Porciones', price: 50.00 },
  ],
  sponges: [
    { name: 'Vainilla', price: 0.00 },
    { name: 'Chocolate', price: 2.50 },
    { name: 'Red Velvet', price: 5.00 },
  ],
  fillings: [
    { name: 'Dulce de Leche', price: 3.00 },
    { name: 'Crema de Fresa', price: 4.00 },
    { name: 'Ganache de Chocolate', price: 5.00 },
  ],
  toppings: [
    { name: 'Merengue Italiano', price: 5.00 },
    { name: 'Crema Chantilly', price: 7.00 },
    { name: 'Fondant', price: 15.00 },
  ],
};

const cake = ref({
  size: {},
  sponge: {},
  filling: {},
  topping: {},
  message: '',
});

const totalPrice = computed(() => {
  const basePrice = 10.00; // Precio base por el trabajo
  return (
    basePrice +
    (cake.value.size.price || 0) +
    (cake.value.sponge.price || 0) +
    (cake.value.filling.price || 0) +
    (cake.value.topping.price || 0)
  );
});

const isStepComplete = computed(() => {
  switch (currentStep.value) {
    case 1: return !!cake.value.size.name;
    case 2: return !!cake.value.sponge.name;
    case 3: return !!cake.value.filling.name;
    case 4: return !!cake.value.topping.name;
    default: return true;
  }
});

const isCakeComplete = computed(() => {
    return !!cake.value.size.name && !!cake.value.sponge.name && !!cake.value.filling.name && !!cake.value.topping.name;
});

const selectOption = (category, option) => {
  cake.value[category] = option;
};

const nextStep = () => {
  if (isStepComplete.value && currentStep.value < 5) {
    currentStep.value++;
  }
};

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
  }
};

const handleAddToCart = async () => {
  if (!store.isLoggedIn) {
    Swal.fire('Inicia Sesión', 'Debes iniciar sesión para añadir tu creación al carrito.', 'info');
    router.push('/login');
    return;
  }
  if (!isCakeComplete.value) {
    Swal.fire('Faltan Pasos', 'Por favor, completa todas las opciones antes de añadir al carrito.', 'warning');
    return;
  }

  const customCake = {
    name: 'Pastel Personalizado',
    price: totalPrice.value,
    description: `Tamaño: ${cake.value.size.name}, Bizcocho: ${cake.value.sponge.name}, Relleno: ${cake.value.filling.name}, Cobertura: ${cake.value.topping.name}. Mensaje: "${cake.value.message || 'Ninguno'}"`,
    image: '/images/custom-cake-placeholder.jpg' // Una imagen genérica para pasteles personalizados
  };

  await store.addCustomCakeToCart(customCake);

  // Mostramos una alerta de éxito y redirigimos a finalizar la compra
  await Swal.fire({
    title: '¡Pastel diseñado!',
    text: 'Tu creación está lista. Te redirigimos para finalizar la compra.',
    icon: 'success',
    timer: 2500,
    showConfirmButton: false,
  });

  router.push('/checkout');
};
</script>

<style scoped>
.page-container { padding-top: 2rem; }
.page-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.8rem; color: var(--color-accent); }
.subtitle { text-align: center; font-size: 1.2rem; color: var(--color-text-secondary); margin-bottom: 3rem; }

.builder-layout { display: grid; grid-template-columns: 200px 3fr 2fr; gap: 2rem; }

/* Columna del Stepper */
.stepper-column { border-right: 2px solid var(--color-border); padding-right: 2rem; }
.step { display: flex; align-items: center; margin-bottom: 2rem; opacity: 0.5; transition: opacity 0.3s; }
.step.active { opacity: 1; font-weight: bold; }
.step.completed { opacity: 0.8; }
.step-number { width: 30px; height: 30px; border-radius: 50%; border: 2px solid var(--color-text-secondary); display: flex; align-items: center; justify-content: center; margin-right: 1rem; }
.step.active .step-number { border-color: var(--color-accent); background-color: var(--color-accent); color: white; }
.step.completed .step-number { border-color: var(--color-success); background-color: var(--color-success); color: white; }

/* Columna de Opciones */
.options-column h2 { font-family: 'Pacifico', cursive; color: var(--color-text-primary); margin-bottom: 1.5rem; }
.options-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; }
.option-card { background: var(--color-surface); border: 2px solid var(--color-border); border-radius: 8px; padding: 1.5rem; text-align: center; cursor: pointer; transition: all 0.2s ease; }
.option-card:hover { transform: translateY(-5px); box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
.option-card.selected { border-color: var(--color-accent); box-shadow: 0 0 0 3px var(--color-accent-hover); }
.option-card h3 { margin: 0 0 0.5rem; }
.option-card p { margin: 0; color: var(--color-text-secondary); font-weight: bold; }
.options-column textarea { width: 100%; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: 8px; font-size: 1rem; background-color: var(--color-surface); color: var(--color-text-primary); }
.step-navigation { display: flex; justify-content: space-between; margin-top: 2rem; }

/* Columna de Resumen */
.summary-column { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 2rem; position: sticky; top: 120px; }
.summary-column h2 { font-family: 'Pacifico', cursive; text-align: center; margin-top: 0; }
.summary-details { margin-bottom: 2rem; }
.summary-details p { margin: 0.5rem 0; }
.summary-price { text-align: center; border-top: 2px dashed var(--color-border); padding-top: 1rem; }
.summary-price p { margin: 0; font-size: 1.2rem; color: var(--color-text-secondary); }
.summary-price span { font-size: 2.5rem; font-weight: bold; color: var(--color-accent); }
.btn-add-cart { width: 100%; margin-top: 2rem; font-size: 1.2rem; }

@media (max-width: 992px) {
  .builder-layout { grid-template-columns: 1fr; }
  .stepper-column { display: flex; justify-content: space-around; border-right: none; border-bottom: 2px solid var(--color-border); padding: 0 0 1rem 0; margin-bottom: 2rem; }
  .step { margin-bottom: 0; }
  .step-title { display: none; }
  .summary-column { order: -1; position: static; margin-bottom: 2rem; }
}
</style>