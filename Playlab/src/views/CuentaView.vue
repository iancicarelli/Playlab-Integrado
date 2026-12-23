<!-- Inicio de sesión y registro: comparten formulario -->
<template>
  <main
    class="flex min-h-screen flex-col items-center justify-center bg-linear-to-br from-purple-700 via-indigo-600 to-purple-800 p-6 text-white"
  >
    <RouterLink
      :to="volver"
      class="absolute top-6 left-6 rounded-2xl bg-white px-4 py-2 font-semibold text-purple-700 shadow-md transition hover:scale-105"
    >
      ← Volver
    </RouterLink>

    <div class="w-full max-w-sm rounded-2xl bg-white/15 p-8 shadow-xl backdrop-blur-md">
      <h1 class="mb-6 text-center text-3xl font-bold">
        {{ registro ? 'Crear cuenta' : 'Iniciar sesión' }}
      </h1>
      <p v-if="hayPendientes" class="mb-4 text-center text-sm">
        Al entrar se guardará el puntaje que acabas de lograr.
      </p>

      <form class="flex flex-col gap-4" @submit.prevent="enviar">
        <label class="flex flex-col gap-1">
          Nombre de usuario
          <input
            v-model.trim="usuario"
            type="text"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            required
            :pattern="registro ? REGLAS.usuario.patron : null"
            :title="registro ? REGLAS.usuario.texto : null"
            :class="CAMPO"
          />
          <small v-if="errores.username" class="text-red-200">{{ errores.username }}</small>
          <small v-else-if="registro" class="opacity-80">{{ REGLAS.usuario.texto }}</small>
        </label>
        <label class="flex flex-col gap-1">
          Contraseña
          <input
            v-model="clave"
            type="password"
            :autocomplete="registro ? 'new-password' : 'current-password'"
            required
            :minlength="registro ? REGLAS.clave.minimo : null"
            :maxlength="registro ? REGLAS.clave.maximo : null"
            :class="CAMPO"
          />
          <small v-if="errores.password" class="text-red-200">{{ errores.password }}</small>
          <small v-else-if="registro" class="opacity-80">{{ REGLAS.clave.texto }}</small>
        </label>
        <label v-if="registro" class="flex flex-col gap-1">
          Repetir contraseña
          <input
            v-model="repetida"
            type="password"
            autocomplete="new-password"
            required
            :class="CAMPO"
          />
        </label>
        <p v-if="registro" class="text-sm opacity-80">
          Guarda bien la contraseña: no se pide correo, así que no se puede recuperar.
        </p>

        <p v-if="error" role="alert" class="text-center text-sm text-red-200">{{ error }}</p>

        <button
          type="submit"
          :disabled="enviando"
          class="cursor-pointer rounded-lg bg-white py-2 font-bold text-purple-700 shadow-md transition hover:scale-105 disabled:cursor-wait disabled:opacity-60"
        >
          {{ enviando ? 'Un momento…' : registro ? 'Crear cuenta' : 'Entrar' }}
        </button>
      </form>

      <p class="mt-4 text-center text-sm">
        {{ registro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?' }}
        <RouterLink
          :to="{ name: registro ? 'Login' : 'Register', query: $route.query }"
          class="underline"
        >
          {{ registro ? 'Inicia sesión' : 'Regístrate' }}
        </RouterLink>
      </p>
    </div>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { REGLAS, entrar, registrar } from '@/services/cuenta'
import { pendientes } from '@/services/puntajesPendientes'

const CAMPO =
  'rounded-lg border border-white/30 bg-white/20 px-4 py-2 text-white focus:ring-2 focus:ring-white/70 focus:outline-none'

const route = useRoute()
const router = useRouter()
const registro = computed(() => route.name === 'Register')
// Solo rutas de este sitio
const volver = computed(() => {
  const { volver: ruta } = route.query
  return typeof ruta === 'string' && /^\/(?!\/)/.test(ruta) ? ruta : '/'
})

const usuario = ref('')
const clave = ref('')
const repetida = ref('')
const error = ref('')
const errores = ref({})
const enviando = ref(false)
const hayPendientes = Object.keys(pendientes()).length > 0

// La página es la misma al pasar de una opción a la otra
watch(registro, () => {
  error.value = ''
  errores.value = {}
})

async function enviar() {
  error.value = ''
  errores.value = {}
  if (registro.value && clave.value !== repetida.value) {
    error.value = 'Las contraseñas no coinciden.'
    return
  }
  enviando.value = true
  try {
    const accion = registro.value ? registrar : entrar
    const guardados = await accion(usuario.value, clave.value)
    // El perfil muestra el puntaje recién guardado
    router.replace(guardados.length > 0 ? { name: 'perfil' } : volver.value)
  } catch (causa) {
    error.value = causa.message
    errores.value = causa.errores ?? {}
  } finally {
    enviando.value = false
  }
}
</script>
