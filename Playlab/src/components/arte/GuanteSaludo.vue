<!-- Guante que se abre y se cierra: así se empieza a jugar -->
<template>
  <span ref="raiz" class="block"><DibujoPixel :nombre="gesto" :escala="escala" /></span>
</template>

<script setup>
import { ref } from 'vue'
import { useAnimacion } from '@/composables/useAnimacion'
import DibujoPixel from './DibujoPixel.vue'

defineProps({ escala: { type: Number, default: 3 } })

const raiz = ref(null)
const gesto = ref('palma')
useAnimacion(raiz, (t) => (gesto.value = t % 1.6 < 1 || t === 1.2 ? 'palma' : 'puno'))
</script>
