<template>
  <section class="panel-control" :role="estado === 'error' ? 'alert' : 'status'">
    <h3>{{ aviso.titulo }}</h3>
    <p>{{ aviso.texto }}</p>
    <div v-if="estado === 'cargando'" class="descarga">
      <!-- Fuera del aviso: leer cada porcentaje en voz alta sería molesto -->
      <progress :value="descarga" max="1" aria-label="Descarga" aria-live="off"></progress>
      <span aria-hidden="true">{{ avance }}</span>
    </div>
    <div class="acciones">
      <button v-if="puedeReintentar" type="button" class="boton" @click="$emit('reintentar')">
        Reintentar
      </button>
      <button type="button" class="boton dos" @click="$emit('teclado')">
        Jugar con teclado o táctil
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { PESO_TOTAL } from '@/controles/gestos/descarga'

const props = defineProps({
  /** 'permiso', 'cargando', 'calibrando' o 'error' */
  estado: { type: String, required: true },
  /** ErrorDeControl, si el estado es 'error' */
  error: { type: Error, default: null },
  /** 'gesture' o 'voice' */
  tipo: { type: String, required: true },
  /** Parte descargada del reconocimiento de gestos, de 0 a 1 */
  descarga: { type: Number, default: 0 },
})
defineEmits(['reintentar', 'teclado'])

const aviso = computed(() => {
  switch (props.estado) {
    case 'error':
      return { titulo: 'No se pudo usar este control', texto: props.error?.message }
    case 'cargando':
      return {
        titulo: 'Preparando los gestos…',
        texto: 'La primera vez se descarga el reconocimiento de manos.',
      }
    case 'calibrando':
      return { titulo: 'Guarda silencio un momento', texto: 'Se está midiendo el ruido del lugar.' }
    default:
      return props.tipo === 'gesture'
        ? {
            titulo: 'Permite usar la cámara',
            texto: 'Se usa solo para ver tu mano. Las imágenes no salen de tu dispositivo.',
          }
        : {
            titulo: 'Permite usar el micrófono',
            texto: 'Se usa solo para escuchar tus órdenes mientras juegas.',
          }
  }
})

const enMegas = (bytes) => Math.round(bytes / 1e6)
const avance = computed(() =>
  props.descarga < 1
    ? `${enMegas(props.descarga * PESO_TOTAL)} de ${enMegas(PESO_TOTAL)} MB`
    : 'Casi listo…',
)

// Con estos errores, repetir el intento no cambia nada
const puedeReintentar = computed(
  () =>
    props.estado === 'error' && !['sin-palabras', 'no-compatible'].includes(props.error?.codigo),
)
</script>

<style scoped>
.panel-control {
  display: grid;
  gap: 14px;
  text-align: center;
}

h3 {
  font-size: 24px;
}

.descarga {
  display: grid;
  gap: 6px;
  justify-items: center;
}

progress {
  width: 100%;
  height: 24px;
  appearance: none;
  border: 3px solid var(--color-lavanda);
  background: var(--color-noche2);
}

progress::-webkit-progress-bar {
  background: var(--color-noche2);
}

progress::-webkit-progress-value {
  background: var(--color-verde3);
}

progress::-moz-progress-bar {
  background: var(--color-verde3);
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}
</style>
