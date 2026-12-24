<!-- Encabezado de las páginas: marca y cuenta -->
<template>
  <header class="barra">
    <router-link to="/" class="marca">
      <DibujoPixel nombre="palma" />
      Playlab
    </router-link>
    <nav aria-label="Principal">
      <router-link :to="{ path: '/', hash: '#records' }" class="records">Récords</router-link>
      <router-link v-if="sesion" :to="{ name: 'perfil' }" class="cuenta">
        {{ sesion.usuario }}
      </router-link>
      <router-link v-else :to="{ name: 'Login', query: consulta }">Iniciar sesión</router-link>
    </nav>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import DibujoPixel from '@/components/arte/DibujoPixel.vue'
import { sesion } from '@/services/sesion'

const route = useRoute()
// Tras entrar se vuelve a la elección de control desde la que se salió
const consulta = computed(() =>
  route.path.startsWith('/juegos/') ? { volver: route.path } : route.query,
)
</script>

<style scoped>
.barra,
nav {
  display: flex;
  align-items: center;
  gap: 12px 22px;
}

.barra {
  justify-content: space-between;
  padding: 18px max(4vw, 16px);
}

.marca {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 700 30px/1 var(--font-titulo);
}

nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 700;
  text-decoration: underline;
}

@media (max-width: 620px) {
  .marca {
    font-size: 26px;
  }

  .records {
    display: none;
  }
}
</style>
