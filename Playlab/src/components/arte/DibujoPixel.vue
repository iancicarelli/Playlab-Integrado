<!-- Un guante o un ícono de `src/arte/`. Es decorativo: el texto va aparte. -->
<template>
  <canvas ref="lienzo" aria-hidden="true"></canvas>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { dibujo } from '@/arte/dibujos'

const props = defineProps({
  nombre: { type: String, required: true },
  /** Píxeles de pantalla por cada píxel del dibujo */
  escala: { type: Number, default: 1 },
})

const lienzo = ref(null)

function copiar() {
  const { width, height } = dibujo(props.nombre)
  const { value: destino } = lienzo
  destino.width = width // también lo limpia
  destino.height = height
  destino.style.width = `${width * props.escala}px`
  destino.style.height = `${height * props.escala}px`
  destino.getContext('2d').drawImage(dibujo(props.nombre), 0, 0)
}

onMounted(copiar)
watch(() => [props.nombre, props.escala], copiar)
</script>

<style scoped>
canvas {
  flex: none;
}
</style>
