<template>
  <div class="container page-container">
    <h1 class="page-title">Contáctanos</h1>
    <p class="subtitle">Estamos aquí para ayudarte. ¡No dudes en visitarnos o enviarnos un mensaje!</p>
    <div class="contact-content">
      <div class="contact-info">
        <h2>Información de Contacto</h2>
        <p><strong>Dirección:</strong> calle nizin #125</p>
        <p><strong>Teléfono:</strong> 235-32-3-47-73</p>
        <p><strong>Correo Electrónico:</strong> contacto@pasteleriaviky.com</p>
        <h3>Horario de Atención</h3>
        <p>Lunes a Sábado: 9:00 AM - 8:00 PM</p>
        <p>Domingo: 10:00 AM - 6:00 PM</p>
      </div>
      <div class="contact-map">
        <h2>Nuestra Ubicación</h2>
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3751.046886777695!2d-96.86022312623798!3d19.92242892485864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85db1137c8c2e449%3A0xba879dac3fcc7ee8!2sNizin%2C%20Benito%20Ju%C3%A1rez%2C%2093826%20Misantla%2C%20Ver.!5e0!3m2!1ses-419!2smx!4v1762644720634!5m2!1ses-419!2smx"
          width="100%"
          height="450"
          style="border:0;"
          allowfullscreen=""
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-container { padding-top: 2rem; min-height: 70vh; }
.page-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.8rem; color: #2563EB; margin-bottom: 0.5rem; }
.subtitle { text-align: center; font-size: 1.2rem; color: #4B5563; margin-bottom: 3rem; }
.contact-content {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 3rem;
  align-items: flex-start;
  background: #fff;
  padding: 2.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
}
.contact-info h2, .contact-info h3 { font-family: 'Pacifico', cursive; color: #1F2937; }
.contact-info p { line-height: 1.7; color: #4B5563; }
.contact-map iframe { border-radius: 8px; }
@media (max-width: 768px) {
  .contact-content { grid-template-columns: 1fr; }
}
</style>