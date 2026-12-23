<template>
  <div class="seleccion">
    <router-link to="/" class="salir">← Todos los juegos</router-link>
    <h1>{{ juego.nombre }}</h1>
    <p>{{ definicion.objetivo }}</p>
    <h2>¿Cómo quieres jugar?</h2>
    <ul>
      <li v-for="opcion in opciones" :key="opcion.tipo">
        <button type="button" :disabled="!opcion.disponible" @click="elegir(opcion.tipo)">
          <span class="icono" aria-hidden="true">{{ opcion.icono }}</span>
          <strong>{{ opcion.nombre }}</strong>
          <span>{{ opcion.disponible ? opcion.resumen : 'No disponible en este navegador.' }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { TIPOS_DE_CONTROL } from '@/controles/tipos'
import { JUEGOS } from '@/games/catalogo'
import { useAudioStore } from '@/services/AudioStore'

const props = defineProps({
  definicion: { type: Object, required: true },
})

const router = useRouter()
const { unlockAudio } = useAudioStore()
const juego = JUEGOS.find(({ slug }) => slug === props.definicion.slug)

const opciones = juego.controles.map((tipo) => {
  const { resumen, disponible } = props.definicion.controles[tipo]
  return { tipo, ...TIPOS_DE_CONTROL[tipo], resumen, disponible: disponible?.() ?? true }
})

function elegir(control) {
  unlockAudio()
  router.push({ name: `${juego.slug}-jugar`, query: { control } })
}
</script>

<style scoped>
.seleccion {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  min-height: 100dvh;
  padding: 4.5rem 1.5rem 2rem;
  background: rgb(0 0 0 / 0.6);
  text-align: center;
}

.salir {
  position: absolute;
  top: 1.25rem;
  left: 1.25rem;
  text-decoration: underline;
}

h1 {
  font-size: 2.5rem;
  font-weight: 800;
}

h2 {
  margin-top: 1rem;
  font-size: 1.25rem;
  font-weight: 600;
}

p {
  max-width: 34rem;
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 1rem;
  width: 100%;
  max-width: 48rem;
}

button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  width: 100%;
  height: 100%;
  padding: 1.25rem;
  border: 2px solid #84cc16;
  border-radius: 0.75rem;
  background: rgb(0 0 0 / 0.65);
  cursor: pointer;
}

button:hover:not(:disabled),
button:focus-visible {
  background: #365314;
}

button:disabled {
  border-color: #6b7280;
  color: #d1d5db;
  cursor: not-allowed;
}

.icono {
  font-size: 2rem;
}
</style>
