<template>
  <div class="botones-control">
    <button
      v-for="({ accion, dibujo, nombre }, i) in botones"
      :key="accion"
      type="button"
      :aria-label="nombre"
      :title="nombre"
      @click="pulsar(accion)"
    >
      <DibujoPixel :nombre="dibujo" :escala="1.5" />
      <kbd aria-hidden="true">{{ i + 1 }}</kbd>
    </button>
  </div>
</template>

<script setup>
import DibujoPixel from '@/components/arte/DibujoPixel.vue'

const props = defineProps({
  control: { type: Object, required: true },
  /** `[{ accion, dibujo, nombre }]`; el número de cada uno es su tecla */
  botones: { type: Array, required: true },
})

function pulsar(accion) {
  props.control.empezar(accion, 'boton')
  props.control.terminar(accion, 'boton')
}
</script>

<style scoped>
.botones-control {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

button {
  position: relative;
  display: grid;
  place-items: center;
  width: 78px;
  height: 72px;
  border: 3px solid var(--color-noche0);
  background: var(--color-noche3);
  box-shadow:
    inset 0 -6px var(--color-noche2),
    inset 0 3px var(--color-lila);
  touch-action: manipulation; /* sin esperar un doble toque */
}

button:hover {
  background: var(--color-lila);
}

button:active {
  background: var(--color-noche1);
  box-shadow: inset 0 3px var(--color-noche2);
}

kbd {
  position: absolute;
  top: 4px;
  right: 5px;
  font: 700 14px/1 var(--font-texto);
  color: var(--color-hueso);
}

@media (hover: none) {
  kbd {
    display: none;
  }
}
</style>
