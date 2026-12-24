<!-- Inicio de sesión y registro: comparten formulario -->
<template>
  <main class="sala" :style="{ backgroundImage: fondoMuro() }">
    <BarraSitio />
    <div class="panel ficha">
      <DibujoPixel nombre="palma" :escala="2" class="mx-auto" />
      <h1>{{ registro ? 'Crear cuenta' : 'Iniciar sesión' }}</h1>
      <p v-if="hayPendientes" class="text-amarillo">
        Al entrar se guardará el puntaje que acabas de lograr.
      </p>

      <form class="grid gap-4 text-left" @submit.prevent="enviar">
        <label class="grid gap-1.5 font-bold">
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
            class="campo"
          />
          <small v-if="errores.username" class="error">{{ errores.username }}</small>
          <small v-else-if="registro" class="pista">{{ REGLAS.usuario.texto }}</small>
        </label>
        <label class="grid gap-1.5 font-bold">
          Contraseña
          <input
            v-model="clave"
            type="password"
            :autocomplete="registro ? 'new-password' : 'current-password'"
            required
            :minlength="registro ? REGLAS.clave.minimo : null"
            :maxlength="registro ? REGLAS.clave.maximo : null"
            class="campo"
          />
          <small v-if="errores.password" class="error">{{ errores.password }}</small>
          <small v-else-if="registro" class="pista">{{ REGLAS.clave.texto }}</small>
        </label>
        <label v-if="registro" class="grid gap-1.5 font-bold">
          Repetir contraseña
          <input
            v-model="repetida"
            type="password"
            autocomplete="new-password"
            required
            class="campo"
          />
        </label>
        <p v-if="registro" class="pista">
          Guarda bien la contraseña: no se pide correo, así que no se puede recuperar.
        </p>

        <p v-if="error" role="alert" class="error text-center">{{ error }}</p>

        <button type="submit" :disabled="enviando" class="boton">
          {{ enviando ? 'Un momento…' : registro ? 'Crear cuenta' : 'Entrar' }}
        </button>
      </form>

      <p>
        {{ registro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?' }}
        <RouterLink
          :to="{ name: registro ? 'Login' : 'Register', query: $route.query }"
          class="enlace"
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
import { fondoMuro } from '@/arte/sala'
import DibujoPixel from '@/components/arte/DibujoPixel.vue'
import BarraSitio from '@/components/BarraSitio.vue'
import { REGLAS, entrar, registrar } from '@/services/cuenta'
import { pendientes } from '@/services/puntajesPendientes'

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

<style scoped>
.sala {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding-bottom: 32px;
}

.ficha {
  display: grid;
  gap: 16px;
  width: min(420px, 100% - 32px);
  margin: auto;
  padding: 24px;
  text-align: center;
}

h1 {
  font-size: 36px;
}

.pista {
  font-size: 15px;
  font-weight: 400;
  color: var(--color-lavanda);
}

.error {
  font-size: 15px;
  color: var(--color-rosa2);
}
</style>
