<template>
  <section class="panel" :role="estado === 'error' ? 'alert' : 'status'">
    <h2>{{ aviso.titulo }}</h2>
    <p>{{ aviso.texto }}</p>
    <div class="acciones">
      <button v-if="puedeReintentar" type="button" @click="$emit('reintentar')">Reintentar</button>
      <button type="button" @click="$emit('teclado')">Jugar con teclado o táctil</button>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** 'permiso', 'cargando', 'calibrando' o 'error' */
  estado: { type: String, required: true },
  /** ErrorDeControl, si el estado es 'error' */
  error: { type: Error, default: null },
  /** 'gesture' o 'voice' */
  tipo: { type: String, required: true },
})
defineEmits(['reintentar', 'teclado'])

const aviso = computed(() => {
  switch (props.estado) {
    case 'error':
      return { titulo: 'No se pudo usar este control', texto: props.error?.message }
    case 'cargando':
      return {
        titulo: 'Preparando los gestos…',
        texto: 'La primera vez puede tardar un poco: se descarga el reconocimiento de manos.',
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

// Con estos errores, repetir el intento no cambia nada
const puedeReintentar = computed(
  () =>
    props.estado === 'error' && !['sin-palabras', 'no-compatible'].includes(props.error?.codigo),
)
</script>

<style scoped>
.panel {
  max-width: 28rem;
  padding: 2rem;
  border-radius: 1rem;
  background: rgb(0 0 0 / 0.8);
  color: #fff;
  text-align: center;
}

h2 {
  font-size: 1.5rem;
  font-weight: 700;
}

p {
  margin: 0.75rem 0 1.5rem;
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

button {
  padding: 0.6rem 1.25rem;
  border-radius: 9999px;
  background: #fff;
  color: #15803d;
  font-weight: 600;
  cursor: pointer;
}
</style>
