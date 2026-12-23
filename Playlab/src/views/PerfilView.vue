<template>
  <main
    class="flex min-h-screen flex-col items-center justify-center bg-linear-to-br from-purple-700 via-indigo-600 to-purple-800 p-6 text-white"
  >
    <RouterLink
      to="/"
      class="absolute top-6 left-6 rounded-2xl bg-white px-4 py-2 font-semibold text-purple-700 shadow-md transition hover:scale-105"
    >
      ← Todos los juegos
    </RouterLink>

    <div class="w-full max-w-md rounded-2xl bg-white/15 p-8 shadow-xl backdrop-blur-md">
      <h1 class="mb-6 text-center text-3xl font-bold break-words">{{ sesion?.usuario }}</h1>

      <p v-if="error" role="alert" class="text-center">
        {{ error }}
        <button type="button" class="cursor-pointer underline" @click="cargar">Reintentar</button>
      </p>
      <p v-else-if="!marcas" role="status" class="text-center">Cargando tus marcas…</p>
      <template v-else>
        <h2 class="mb-2 font-semibold">Tus mejores marcas</h2>
        <ul>
          <li
            v-for="{ id, slug, nombre, icono } in JUEGOS"
            :key="id"
            class="flex justify-between gap-4 border-b border-white/20 py-2"
          >
            <RouterLink :to="{ name: slug }" class="hover:underline">
              <span aria-hidden="true">{{ icono }}</span> {{ nombre }}
            </RouterLink>
            <strong v-if="marcas[id]">{{ marcas[id].toLocaleString('es') }}</strong>
            <span v-else class="opacity-80">Sin puntaje</span>
          </li>
        </ul>
      </template>

      <button
        type="button"
        class="mt-6 w-full cursor-pointer rounded-lg bg-white py-2 font-bold text-purple-700 shadow-md transition hover:scale-105"
        @click="cerrar"
      >
        Cerrar sesión
      </button>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { JUEGOS } from '@/games/catalogo'
import { api } from '@/services/api'
import { salir } from '@/services/cuenta'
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
