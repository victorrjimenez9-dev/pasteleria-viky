<template>
  <div class="container page-container">
    <h1 class="page-title">Nuestra Dulce Historia</h1>
    <div class="about-content">
      <img src="https://images.unsplash.com/photo-1559620192-032c4bc4674e?q=80&w=1964" alt="Pasteleros trabajando" class="about-image">
      <div class="about-text">
        <p><strong>Pasteleria Viky</strong> nació en una pequeña cocina, con una gran pasión por crear momentos felices a través de la repostería. Creemos que cada pastel cuenta una historia y cada postre es una celebración.</p>
        <p>Utilizamos solo los ingredientes más frescos y de la más alta calidad, combinando recetas tradicionales con un toque de innovación. Nuestra misión es simple: llevar alegría a tu hogar, un bocado a la vez.</p>
        <p>Gracias por ser parte de nuestro dulce viaje. ¡Esperamos endulzar tu día!</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-container { padding-top: 2rem; min-height: 70vh; }
.page-title { text-align: center; font-family: 'Pacifico', cursive; font-size: 2.8rem; color: #2563EB; margin-bottom: 2.5rem; }
.about-content {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 2rem;
  align-items: center;
}
.about-image { width: 100%; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); }
.about-text p {
  font-size: 1.1rem;
  line-height: 1.7;
  margin-bottom: 1rem;
  color: #1F2937;
}

@media (max-width: 768px) {
  .about-content { grid-template-columns: 1fr; }
}
</style>