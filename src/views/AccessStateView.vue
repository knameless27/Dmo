<template>
  <main class="access-state" role="main">
    <h1>{{ forbidden ? 'Acceso no autorizado' : 'Página no encontrada' }}</h1>
    <p>{{ forbidden ? 'Tu cuenta no tiene permiso para ver esta sección. Si necesitas acceso, contacta al administrador de tu clínica.' : 'No encontramos la página que buscas.' }}</p>
    <RouterLink to="/">Volver al inicio</RouterLink>
  </main>
</template>

<script>
export default { props: { forbidden: { type: Boolean, default: false } } };
</script>

<style scoped>
.access-state { max-width: 680px; margin: auto; padding: var(--space-8) var(--space-4); text-align: center; }
.access-state p { line-height: 1.6; }
</style>
