<!-- Máquina de un juego, con su pantalla en movimiento -->
<template>
  <canvas ref="lienzo" width="92" height="140" aria-hidden="true"></canvas>
</template>

<script setup>
import { ref } from 'vue'
import { dibujarMaquina } from '@/arte/maquinas'
import { useAnimacion } from '@/composables/useAnimacion'

const props = defineProps({ slug: { type: String, required: true } })

const lienzo = ref(null)
useAnimacion(lienzo, (t) => dibujarMaquina(lienzo.value.getContext('2d'), props.slug, t))
</script>

<style scoped>
canvas {
  display: block;
  width: 276px;
  height: 420px;
}
</style>
