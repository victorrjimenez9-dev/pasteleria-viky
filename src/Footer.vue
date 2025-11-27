<template>
  <footer class="site-footer">
    <div class="container footer-content">
      <div class="footer-section about">
        <h2 class="footer-title">Pasteleria Viky</h2>
        <p>Endulzando tus momentos especiales con recetas hechas con amor y los ingredientes de la más alta calidad.</p>
      </div>
      <div class="footer-section contact">
        <h3 class="footer-subtitle">Contacto</h3>
        <p><strong>Dirección:</strong> calle nizin #125</p>
        <p><strong>Teléfono:</strong> 235-32-3-47-73</p>
        <p><strong>Email:</strong> contacto@pasteleriaviky.com</p>
      </div>
      <div class="footer-section social">
        <h3 class="footer-subtitle">Síguenos</h3>
        <div class="social-links">
          <a href="#" target="_blank" rel="noopener noreferrer">Facebook</a>
          <a href="#" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="#" target="_blank" rel="noopener noreferrer">Twitter</a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; 2025 Pasteleria Viky. Todos los derechos reservados.</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background-color: #3D2B1F; /* Marrón oscuro fijo para contraste */
  color: #F5F5F5;
  padding: 3rem 0 0;
  margin-top: 4rem;
}
.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  padding-bottom: 3rem;
}
.footer-title {
  font-family: 'Pacifico', cursive;
  color: var(--color-accent);
  font-size: 1.8rem;
  margin-bottom: 1rem;
}
.footer-subtitle {
  font-size: 1.2rem;
  font-weight: 600;
  color: #FFFFFF;
  margin-bottom: 1rem;
}
.footer-section p { line-height: 1.6; color: #E0E0E0; }
.social-links { display: flex; flex-direction: column; gap: 0.5rem; }
.social-links a { color: #E0E0E0; text-decoration: none; transition: color 0.3s ease; }
.social-links a:hover { color: var(--color-accent); }
.footer-bottom {
  text-align: center;
  padding: 1.5rem 0;
  border-top: 1px solid #5D4037;
}
</style>