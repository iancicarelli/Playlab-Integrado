<template>
  <div class="sala" :style="{ backgroundImage: fondoMuro() }">
    <BarraSitio />
    <div class="eleccion">
      <MaquinaArcade :slug="juego.slug" class="maquina" />
      <div>
        <h1>{{ juego.nombre }}</h1>
        <p class="objetivo">{{ definicion.objetivo }}</p>
        <h2>¿Cómo quieres jugar?</h2>
        <ul>
          <li v-for="opcion in opciones" :key="opcion.tipo">
            <button type="button" :disabled="!opcion.disponible" @click="elegir(opcion.tipo)">
              <span class="dibujo">
                <DibujoPixel
                  :nombre="opcion.dibujo"
                  :escala="opcion.tipo === 'gesture' ? 1.5 : 3"
                />
              </span>
              <span>
                <strong>{{ opcion.nombre }}</strong>
                {{ opcion.disponible ? opcion.resumen : 'No disponible en este navegador.' }}
              </span>
            </button>
          </li>
        </ul>
        <router-link to="/" class="enlace">Todos los juegos</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { fondoMuro } from '@/arte/sala'
import DibujoPixel from '@/components/arte/DibujoPixel.vue'
import MaquinaArcade from '@/components/arte/MaquinaArcade.vue'
import BarraSitio from '@/components/BarraSitio.vue'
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
.sala {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.eleccion {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: clamp(24px, 5vw, 72px);
  width: min(1040px, 100%);
  margin: auto;
  padding: 12px max(4vw, 16px) 40px;
}

h1 {
  font-size: clamp(38px, 5vw, 60px);
  text-shadow: 0 4px 0 var(--ambiente);
}

.objetivo {
  max-width: 46ch;
  margin: 14px 0 26px;
}

h2 {
  font-size: 24px;
}

ul {
  display: grid;
  gap: 12px;
  margin: 14px 0 22px;
}

button {
  display: flex;
  align-items: center;
  gap: 18px;
  width: 100%;
  min-height: 84px;
  padding: 10px 18px 14px;
  border: 3px solid var(--color-noche0);
  background: var(--color-noche3);
  box-shadow:
    inset 0 -6px var(--color-noche2),
    inset 0 3px var(--color-lila);
  text-align: left;
}

button:hover:not(:disabled) {
  background: var(--color-lila);
}

button:active:not(:disabled) {
  padding-block: 13px 11px;
  box-shadow: inset 0 3px var(--color-noche2);
}

button:disabled {
  background: var(--color-noche1);
  box-shadow: none;
  color: var(--color-lavanda);
  cursor: not-allowed;
}

.dibujo {
  display: grid;
  flex: none;
  place-items: center;
  width: 48px;
}

strong {
  display: block;
  font: 700 22px/1.2 var(--font-titulo);
}

@media (max-width: 760px) {
  .eleccion {
    grid-template-columns: minmax(0, 1fr);
  }

  .maquina {
    display: none;
  }
}
</style>
