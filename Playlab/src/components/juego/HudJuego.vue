<template>
  <header class="hud">
    <dl>
      <div>
        <dt>Puntaje</dt>
        <dd data-prueba="puntaje">{{ marcador(puntaje) }}</dd>
      </div>
      <div>
        <dt>Mejor</dt>
        <dd data-prueba="mejor">{{ marcador(mejor) }}</dd>
      </div>
    </dl>

    <!-- Sin foco tras un clic: si no, el espacio volvería a pulsar el botón en vez de saltar -->
    <div class="botones" @click="$event.detail > 0 && $event.target.closest('button')?.blur()">
      <input
        v-model.number="volume"
        type="range"
        min="0"
        max="100"
        step="5"
        aria-label="Volumen"
        @change="$event.target.blur()"
      />
      <button
        type="button"
        :aria-label="muted ? 'Activar el sonido' : 'Silenciar'"
        :title="muted ? 'Activar el sonido' : 'Silenciar'"
        @click="muted = !muted"
      >
        <DibujoPixel :nombre="muted ? 'silencio' : 'sonido'" :escala="2" />
      </button>
      <button
        type="button"
        aria-label="Pausar"
        title="Pausar (Esc)"
        :disabled="!pausable"
        @click="$emit('pausar')"
      >
        <DibujoPixel nombre="pausa" :escala="2" />
      </button>
      <router-link to="/" aria-label="Salir del juego" title="Salir del juego">
        <DibujoPixel nombre="salir" :escala="2" />
      </router-link>
    </div>
  </header>
</template>

<script setup>
import DibujoPixel from '@/components/arte/DibujoPixel.vue'
import { useAudioStore } from '@/services/AudioStore'
import { marcador } from '@/services/records'

defineProps({
  puntaje: { type: Number, required: true },
  mejor: { type: Number, required: true },
  pausable: { type: Boolean, required: true },
})
defineEmits(['pausar'])

const { volume, muted } = useAudioStore()
</script>

<style scoped>
.hud {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 22px;
  padding: 8px 14px;
  background: var(--color-noche0);
}

dl {
  display: flex;
  gap: 26px;
}

dt {
  font-size: 13px;
  line-height: 1.2;
  color: var(--color-lavanda);
}

dd {
  font: 18px/1.3 var(--font-marcador);
  color: var(--color-amarillo);
}

dl div + div dd {
  color: var(--color-hueso);
}

.botones {
  display: flex;
  align-items: center;
  gap: 22px;
}

.botones button,
.botones a {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  background: var(--color-noche2);
  box-shadow: inset 0 -4px var(--color-noche1);
}

.botones button:hover:not(:disabled),
.botones a:hover {
  background: var(--color-noche3);
}

.botones button:disabled canvas {
  opacity: 0.4;
}

input {
  width: 96px;
  height: 24px;
  appearance: none;
  background: linear-gradient(var(--color-noche3) 0 0) center / 100% 6px no-repeat;
  cursor: pointer;
}

input::-webkit-slider-thumb {
  width: 12px;
  height: 24px;
  appearance: none;
  border: 0;
  background: var(--color-ambar);
}

input::-moz-range-thumb {
  width: 12px;
  height: 24px;
  border: 0;
  border-radius: 0;
  background: var(--color-ambar);
}

@media (max-width: 620px), (max-height: 500px) {
  .hud {
    padding: 10px 8px;
  }

  dl {
    gap: 16px;
  }

  dd {
    font-size: 15px;
  }

  .botones {
    gap: 8px;
  }

  input {
    display: none;
  }
}
</style>
