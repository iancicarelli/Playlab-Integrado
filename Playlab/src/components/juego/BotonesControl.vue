<template>
  <div class="botones-control">
    <button
      v-for="({ accion, icono, nombre }, i) in botones"
      :key="accion"
      type="button"
      :aria-label="nombre"
      :title="nombre"
      @click="pulsar(accion)"
    >
      <span aria-hidden="true">{{ icono }}</span>
      <kbd aria-hidden="true">{{ i + 1 }}</kbd>
    </button>
  </div>
</template>

<script setup>
const props = defineProps({
  control: { type: Object, required: true },
  /** `[{ accion, icono, nombre }]`; el número de cada uno es su tecla */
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
  gap: 0.5rem;
}

button {
  position: relative;
  width: 4.5rem;
  height: 4rem;
  border: 2px solid #84cc16;
  border-radius: 0.75rem;
  background: rgb(0 0 0 / 0.7);
  font-size: 1.75rem;
  cursor: pointer;
  touch-action: manipulation; /* sin esperar un doble toque */
}

button:hover,
button:focus-visible {
  background: #365314;
}

button:active {
  background: #84cc16;
}

kbd {
  position: absolute;
  top: 0.1rem;
  right: 0.35rem;
  font-size: 0.75rem;
  color: #d1d5db;
}

@media (hover: none) {
  kbd {
    display: none;
  }
}
</style>
