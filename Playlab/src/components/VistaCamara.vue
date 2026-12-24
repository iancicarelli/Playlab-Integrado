<template>
  <figure class="vista">
    <div class="camara" :class="{ reconocida: gesto }">
      <!-- Se muestra como espejo: la mano se mueve hacia el mismo lado que la del jugador -->
      <div class="espejo">
        <video ref="video" autoplay playsinline muted @loadedmetadata="ajustarLienzo"></video>
        <canvas ref="lienzo"></canvas>
      </div>
      <i v-for="n in 4" :key="n" aria-hidden="true"></i>
    </div>
    <figcaption>
      <DibujoPixel :nombre="gesto ?? 'palma'" :class="{ apagado: !gesto }" />
      <span>
        <strong>{{ texto }}</strong>
        <span v-if="resumen" class="resumen">{{ resumen }}</span>
      </span>
    </figcaption>
  </figure>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import DibujoPixel from '@/components/arte/DibujoPixel.vue'
import dibujarMano from '@/controles/gestos/dibujarMano'
import { GESTOS } from '@/controles/gestos/gestos'

const props = defineProps({
  /** ControlGestos en estado 'listo' */
  control: { type: Object, required: true },
  /** Texto para cada gesto, p. ej. `{ palma: 'Arriba' }`. Por defecto, el nombre del gesto. */
  etiquetas: { type: Object, default: () => ({}) },
  /** Cómo se juega, en una frase */
  resumen: { type: String, default: null },
})

const video = ref(null)
const lienzo = ref(null)
const hayMano = ref(false)
const gesto = ref(null)
let dejarDeDetectar = null

const texto = computed(() => {
  if (!hayMano.value) return 'Muestra tu mano a la cámara'
  if (!gesto.value) return 'Mano a la vista'
  return props.etiquetas[gesto.value] ?? GESTOS[gesto.value].etiqueta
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
  display: flex;
  flex: 1;
  align-items: center;
  gap: 18px;
}

.camara {
  position: relative;
  flex: none;
  width: var(--camara, 102px);
  aspect-ratio: 4 / 3;
  border: 3px solid var(--color-noche0);
  background: var(--color-noche2);
}

.espejo,
.espejo video,
.espejo canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.espejo {
  transform: scaleX(-1);
}

.espejo video,
.espejo canvas {
  object-fit: cover;
}

.espejo canvas {
  image-rendering: auto;
}

/* Esquinas del visor: verdes cuando se reconoce un gesto */
i {
  position: absolute;
  width: 12.5%;
  aspect-ratio: 1;
  border: solid var(--color-ambar);
  border-width: 3px 0 0 3px;
}

.reconocida i {
  border-color: var(--color-verde3);
}

i:nth-of-type(1) {
  top: 6%;
  left: 6%;
}

i:nth-of-type(2) {
  top: 6%;
  right: 6%;
  transform: scaleX(-1);
}

i:nth-of-type(3) {
  bottom: 6%;
  left: 6%;
  transform: scaleY(-1);
}

i:nth-of-type(4) {
  right: 6%;
  bottom: 6%;
  transform: scale(-1);
}

figcaption {
  display: flex;
  align-items: center;
  gap: 12px;
}

strong,
.resumen {
  display: block;
}

.resumen {
  font-weight: 400;
}

.apagado {
  opacity: 0.45;
}
</style>
