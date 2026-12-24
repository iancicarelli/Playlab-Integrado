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
  height: 24px;
  border: 3px solid var(--color-noche0);
  background: var(--color-noche2);
}

.nivel {
  height: 100%;
  background: var(--color-lavanda);
}

.nivel.activo {
  background: var(--color-verde3);
}

/* Desde esta marca, la voz cuenta como acción */
.umbral {
  position: absolute;
  top: -3px;
  width: 6px;
  height: 24px;
  background: var(--color-rojo2);
}
</style>
