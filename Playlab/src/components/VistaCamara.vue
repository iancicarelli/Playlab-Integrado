<template>
  <figure class="vista">
    <!-- Se muestra como espejo: la mano se mueve hacia el mismo lado que la del jugador -->
    <div class="espejo">
      <video ref="video" autoplay playsinline muted @loadedmetadata="ajustarLienzo"></video>
      <canvas ref="lienzo"></canvas>
    </div>
    <figcaption>{{ texto }}</figcaption>
  </figure>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import dibujarMano from '@/controles/gestos/dibujarMano'
import { GESTOS } from '@/controles/gestos/gestos'

const props = defineProps({
  /** ControlGestos en estado 'listo' */
  control: { type: Object, required: true },
  /** Texto para cada gesto, p. ej. `{ palma: 'Arriba' }`. Por defecto, el nombre del gesto. */
  etiquetas: { type: Object, default: () => ({}) },
})

const video = ref(null)
const lienzo = ref(null)
const hayMano = ref(false)
const gesto = ref(null)
let dejarDeDetectar = null

const texto = computed(() => {
  if (!hayMano.value) return 'Muestra tu mano'
  if (!gesto.value) return 'Haz un gesto'
  const { icono, etiqueta } = GESTOS[gesto.value]
  return `${icono} ${props.etiquetas[gesto.value] ?? etiqueta}`
})

function ajustarLienzo() {
  lienzo.value.width = video.value.videoWidth
  lienzo.value.height = video.value.videoHeight
}

onMounted(() => {
  video.value.srcObject = props.control.flujo
  dejarDeDetectar = props.control.alDetectar(({ estable, puntos }) => {
    hayMano.value = Boolean(puntos)
    gesto.value = estable
    dibujarMano(lienzo.value, puntos)
  })
})

onBeforeUnmount(() => {
  dejarDeDetectar()
  video.value.srcObject = null
})
</script>

<style scoped>
.vista {
  position: relative;
  overflow: hidden;
  background: #000;
}

.espejo {
  position: relative;
  transform: scaleX(-1);
}

video {
  display: block;
  width: 100%;
}

canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

figcaption {
  position: absolute;
  inset: auto 0 0;
  padding: 0.25rem;
  background: rgb(0 0 0 / 0.65);
  color: #fff;
  font-weight: 600;
  text-align: center;
}
</style>
