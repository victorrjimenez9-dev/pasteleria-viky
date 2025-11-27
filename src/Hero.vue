<template>
  <section class="hero">
    <div class="hero-content">
      <h1>El Sabor que te Hace Sonreír</h1>
      <p>Pasteles, postres y delicias hechas con amor, directo a tu puerta.</p> 
      <RouterLink to="/menu" class="btn">Ver Menú</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.hero {
  background-image: url('https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?q=80&w=2850&auto=format&fit=crop');
  background-size: cover;
  background-position: center;
  height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: white;
}
.hero-content { background-color: rgba(0, 0, 0, 0.4); padding: 2rem; border-radius: 10px; }
.hero h1 { font-family: 'Pacifico', cursive; font-size: 4rem; margin-bottom: 1rem; }
.hero p { font-size: 1.25rem; margin-bottom: 2rem; }
</style>