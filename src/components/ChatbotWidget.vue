<template>
  <div class="chatbot-container">
    <!-- Ventana del Chat -->
    <div v-if="isOpen" class="chat-window">
      <div class="chat-header">
        <p>Asistente Virtual 🍰</p>
        <button @click="toggleChat" class="close-btn">&times;</button>
      </div>
      <div class="chat-body" ref="chatBody">
        <div v-for="(message, index) in messages" :key="index" :class="['message', message.sender]">
          {{ message.text }}
          <RouterLink v-if="message.link" :to="message.link.to" class="chat-link">{{ message.link.text }}</RouterLink>
        </div>
      </div>
      <div class="chat-footer">
        <form @submit.prevent="sendMessage">
          <input type="text" v-model="userInput" placeholder="Escribe tu pregunta..." autocomplete="off">
          <button type="submit">Enviar</button>
        </form>
      </div>
    </div>

    <!-- Botón para abrir/cerrar el chat -->
    <button @click="toggleChat" class="chat-toggle-btn">
      <span v-if="!isOpen">💬</span>
      <span v-else>✕</span>
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from 'vue';
import { useRouter } from 'vue-router';
import { store } from '../store'; // Importamos el store para saber si el usuario está logueado

const isOpen = ref(false);
const userInput = ref('');
const messages = ref([]);
const chatBody = ref(null); // Para hacer scroll automático
const router = useRouter();
const userName = store.user ? store.user.name.split(' ')[0] : ''; // Obtenemos el primer nombre del usuario

const addMessage = (text, sender, link = null) => {
  messages.value.push({ text, sender, link });
};

const getBotResponse = (text) => {
  const lowerText = text.toLowerCase();

  if (lowerText.includes('hola') || lowerText.includes('buenos días')) {
    const greeting = userName ? `¡Hola, ${userName}!` : '¡Hola!';
    return `${greeting} Soy tu asistente virtual de Pastelería Viky. ¿En qué puedo ayudarte hoy?`;
  }
  if (lowerText.includes('horario') || lowerText.includes('abren') || lowerText.includes('cierran')) {
    return 'Nuestro horario de atención es de Lunes a Sábado, de 9:00 AM a 8:00 PM. ¡Te esperamos!';
  }
  if (lowerText.includes('envío') || lowerText.includes('delivery')) {
    return 'Sí, realizamos envíos a domicilio. El costo y tiempo de entrega dependen de tu ubicación. Puedes ver más detalles al finalizar tu compra.';
  }
  if (lowerText.includes('dirección') || lowerText.includes('ubicación') || lowerText.includes('dónde están')) {
    return 'Nos encontramos en la calle Nizin #125. ¡Será un placer recibirte!';
  }
  if (lowerText.includes('teléfono') || lowerText.includes('contacto') || lowerText.includes('llamar')) {
    return 'Puedes contactarnos al número 235-32-3-47-73 o por correo a contacto@pasteleriaviky.com.';
  }
  if (lowerText.includes('pago') || lowerText.includes('pagar') || lowerText.includes('tarjeta')) {
    return 'Aceptamos pagos con tarjeta de crédito/débito de forma segura a través de nuestra plataforma, así como transferencias.';
  }
  if (lowerText.includes('pedido especial') || lowerText.includes('personalizado')) {
    return '¡Claro que sí! Para pedidos personalizados o para eventos, por favor contáctanos directamente por teléfono o email para darte una atención especializada.';
  }
  if (lowerText.includes('productos') || lowerText.includes('menú') || lowerText.includes('pasteles')) {
    addMessage('¡Claro! Tenemos una gran variedad de delicias. Puedes ver todo nuestro catálogo aquí:', 'bot');
    return { type: 'navigation', to: '/menu', text: 'Ir al Menú' };
  }
  if (lowerText.includes('crear cuenta') || lowerText.includes('registrarme')) {
    addMessage('Es muy fácil. Puedes crear tu cuenta personal en la siguiente página:', 'bot');
    return { type: 'navigation', to: '/register', text: 'Crear mi cuenta' };
  }
  if (lowerText.includes('mi pedido') || lowerText.includes('dónde está mi orden')) {
    if (store.isLoggedIn) {
      addMessage('Puedes ver el historial y estado de tus pedidos en tu perfil:', 'bot');
      return { type: 'navigation', to: '/profile', text: 'Ver mis pedidos' };
    }
    return 'Para ver tus pedidos, primero necesitas iniciar sesión en tu cuenta.';
  }
  if (lowerText.includes('gracias') || lowerText.includes('muchas gracias')) {
    return '¡De nada! Si tienes otra pregunta, no dudes en consultarme.';
  }
  if (lowerText.includes('quién eres') || lowerText.includes('eres un robot')) {
    return 'Soy un asistente virtual programado para ayudarte a resolver tus dudas sobre Pastelería Viky. ¡Estoy aquí para servirte!';
  }
  if (lowerText.includes('ayuda')) {
    return 'Puedes preguntarme sobre:\n- Horarios y ubicación\n- Métodos de pago y envíos\n- Nuestro menú de productos\n- Cómo crear una cuenta\n- ¡O simplemente salúdame!';
  }

  return 'Lo siento, no entendí muy bien tu pregunta. Puedes intentar reformularla o preguntar por "ayuda" para ver una lista de temas que conozco.';
};

const sendMessage = () => {
  const trimmedInput = userInput.value.trim();
  if (!trimmedInput) return;

  addMessage(trimmedInput, 'user');
  userInput.value = '';

  setTimeout(() => {
    const botResponse = getBotResponse(trimmedInput);
    if (typeof botResponse === 'object' && botResponse.type === 'navigation') {
      // Si la respuesta es una navegación, no se añade un mensaje de texto, sino un link
      const lastMessage = messages.value[messages.value.length - 1];
      if (lastMessage.sender === 'bot') {
        lastMessage.link = { to: botResponse.to, text: botResponse.text };
      }
    } else {
      addMessage(botResponse, 'bot');
    }
  }, 600);
};

const toggleChat = () => {
  isOpen.value = !isOpen.value;
  if (isOpen.value && messages.value.length === 0) {
    // Mensaje de bienvenida la primera vez que se abre
    setTimeout(() => {
      const welcomeMessage = userName ? `¡Bienvenido de nuevo, ${userName}!` : '¡Bienvenido a Pastelería Viky!';
      addMessage(`${welcomeMessage} ¿Cómo puedo ayudarte?`, 'bot');
    }, 300);
  }
};

// Observa los cambios en los mensajes para hacer scroll hacia el final
watch(messages, async () => {
  await nextTick();
  if (chatBody.value) {
    chatBody.value.scrollTop = chatBody.value.scrollHeight;
  }
}, { deep: true });
</script>

<style scoped>
.chatbot-container {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
}

.chat-toggle-btn {
  background-color: #2563EB;
  color: white;
  border: none;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  font-size: 24px;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
  display: flex;
  justify-content: center;
  align-items: center;
}

.chat-window {
  width: 350px;
  height: 500px;
  background: #f9f9f9;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-bottom: 10px;
}

.chat-header {
  background: #2563EB;
  color: white;
  padding: 1rem;
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.chat-header p { margin: 0; font-family: 'Pacifico', cursive; font-size: 1.3rem; }
.close-btn { background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer; }

.chat-body {
  flex-grow: 1;
  padding: 1rem;
  overflow-y: auto;
}

.message {
  padding: 0.7rem 1rem;
  border-radius: 18px;
  margin-bottom: 0.8rem;
  max-width: 80%;
  line-height: 1.4;
  white-space: pre-wrap; /* Para respetar los saltos de línea */
}
.message.user {
  background: #D1D5DB;
  color: #1F2937;
  align-self: flex-end;
  margin-left: auto;
}
.message.bot {
  background: #fff;
  color: #1F2937;
  align-self: flex-start;
  border: 1px solid #E5E7EB;
}
.chat-link {
  display: block;
  margin-top: 8px;
  font-weight: bold;
  color: #2563EB;
}

.chat-footer {
  padding: 0.5rem 1rem;
  border-top: 1px solid #E5E7EB;
}
.chat-footer form {
  display: flex;
}
.chat-footer input {
  flex-grow: 1;
  border: 1px solid #D1D5DB;
  padding: 0.75rem;
  border-radius: 20px;
  margin-right: 0.5rem;
}
.chat-footer button {
  background: #2563EB;
  color: white;
  border: none;
  border-radius: 20px;
  padding: 0 1rem;
  cursor: pointer;
}
</style>