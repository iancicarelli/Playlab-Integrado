<template>
  <header class="hud">
    <dl>
      <div>
        <dt>Puntaje</dt>
        <dd data-prueba="puntaje">{{ puntaje.toLocaleString('es') }}</dd>
      </div>
      <div>
        <dt>Mejor</dt>
        <dd data-prueba="mejor">{{ mejor.toLocaleString('es') }}</dd>
      </div>
    </dl>

    <span class="control" :title="`Control: ${control.nombre}`">
      <span aria-hidden="true">{{ control.icono }}</span>
      <span class="nombre">{{ control.nombre }}</span>
    </span>

    <!-- Sin foco tras un clic: si no, el espacio volvería a pulsar el botón en vez de saltar -->
    <div class="botones" @click="$event.detail > 0 && $event.target.blur()">
      <button
        type="button"
        :aria-label="muted ? 'Activar el sonido' : 'Silenciar'"
        :title="muted ? 'Activar el sonido' : 'Silenciar'"
        @click="muted = !muted"
      >
        {{ muted ? '🔇' : '🔊' }}
      </button>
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
        aria-label="Pausar"
        title="Pausar (Esc)"
        :disabled="!pausable"
        @click="$emit('pausar')"
      >
        ⏸️
      </button>
      <router-link to="/" aria-label="Salir del juego" title="Salir del juego">✖️</router-link>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { TIPOS_DE_CONTROL } from '@/controles/tipos'
import { useAudioStore } from '@/services/AudioStore'

const props = defineProps({
  puntaje: { type: Number, required: true },
  mejor: { type: Number, required: true },
  tipo: { type: String, required: true },
  pausable: { type: Boolean, required: true },
})
defineEmits(['pausar'])

const { volume, muted } = useAudioStore()
const control = computed(() => TIPOS_DE_CONTROL[props.tipo])
</script>

<style scoped>
.hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
}

dl {
  display: flex;
  gap: 1rem;
}

dt {
  font-size: 0.75rem;
  color: #d1d5db;
}

dd {
  font-size: 1.25rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.control {
  display: flex;
  gap: 0.4rem;
  white-space: nowrap;
}

.botones {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.botones button,
.botones a {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: rgb(255 255 255 / 0.12);
  cursor: pointer;
}

.botones button:disabled {
  opacity: 0.4;
  cursor: default;
}

input {
  width: 6rem;
  accent-color: #84cc16;
}

@media (max-width: 40rem) {
  .nombre,
  input {
    display: none;
  }
}
</style>
