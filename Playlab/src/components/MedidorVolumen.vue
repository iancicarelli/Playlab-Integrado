<template>
  <div class="medidor-volumen" role="img" aria-label="Volumen de tu voz">
    <div
      class="nivel"
      :class="{ activo: medicion.activo }"
      :style="{ width: porcentaje(medicion.nivel) }"
    ></div>
    <div
      v-if="medicion.umbral !== null"
      class="umbral"
      :style="{ left: porcentaje(medicion.umbral) }"
    ></div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  /** ControlVolumen */
  control: { type: Object, required: true },
})

const MINIMO = -60 // dB
const medicion = ref({ nivel: MINIMO, umbral: null, activo: false })
let dejarDeMedir = null

watch(
  () => props.control,
  (control) => {
    dejarDeMedir?.()
    dejarDeMedir = control.alMedir((nueva) => (medicion.value = nueva))
  },
  { immediate: true },
)
onBeforeUnmount(() => dejarDeMedir())

const porcentaje = (nivel) => `${Math.max(0, Math.min(100, ((nivel - MINIMO) / -MINIMO) * 100))}%`
</script>

<style scoped>
.medidor-volumen {
  position: relative;
  height: 1.5rem;
  overflow: hidden;
  border-radius: 0.375rem;
  background: #374151;
}

.nivel {
  height: 100%;
  background: #9ca3af;
}

.nivel.activo {
  background: #84cc16;
}

/* Desde esta marca, la voz cuenta como acción */
.umbral {
  position: absolute;
  top: 0;
  width: 3px;
  height: 100%;
  background: #fff;
}
</style>
