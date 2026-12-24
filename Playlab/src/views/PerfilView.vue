<template>
  <main class="sala" :style="{ backgroundImage: fondoMuro() }">
    <BarraSitio />
    <div class="panel ficha">
      <h1>{{ sesion?.usuario }}</h1>

      <p v-if="error" role="alert">
        {{ error }}
        <button type="button" class="enlace" @click="cargar">Reintentar</button>
      </p>
      <p v-else-if="!marcas" role="status">Cargando tus marcas…</p>
      <template v-else>
        <h2>Tus mejores marcas</h2>
        <ul>
          <li v-for="{ id, slug, nombre } in JUEGOS" :key="id">
            <RouterLink :to="{ name: slug }" class="enlace">{{ nombre }}</RouterLink>
            <strong v-if="marcas[id]">{{ marcador(marcas[id]) }}</strong>
            <span v-else class="text-lavanda">Sin puntaje</span>
          </li>
        </ul>
      </template>

      <div class="acciones">
        <RouterLink to="/" class="boton">Jugar</RouterLink>
        <button type="button" class="boton dos" @click="cerrar">Cerrar sesión</button>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { fondoMuro } from '@/arte/sala'
import BarraSitio from '@/components/BarraSitio.vue'
import { JUEGOS } from '@/games/catalogo'
import { api } from '@/services/api'
import { salir } from '@/services/cuenta'
import { marcador } from '@/services/records'
import { haySesion, sesion } from '@/services/sesion'

const router = useRouter()
const marcas = ref(null) // id del juego -> puntaje
const error = ref('')

async function cargar() {
  error.value = ''
  try {
    const { scores } = await api.perfil()
    marcas.value = Object.fromEntries(scores.map(({ gameId, score }) => [gameId, score]))
  } catch (causa) {
    if (haySesion()) error.value = causa.message
    else router.replace({ name: 'Login', query: { volver: '/perfil' } })
  }
}
cargar()

function cerrar() {
  salir()
  router.push('/')
}
</script>

<style scoped>
.sala {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding-bottom: 32px;
}

.ficha {
  display: grid;
  gap: 18px;
  width: min(520px, 100% - 32px);
  margin: auto;
  padding: 28px 24px;
}

h1 {
  font-size: 40px;
  overflow-wrap: anywhere;
}

h2 {
  font-size: 24px;
}

li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 52px;
  border-top: 3px solid var(--color-noche2);
}

strong {
  color: var(--color-amarillo);
  font: 16px/1 var(--font-marcador);
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
