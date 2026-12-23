<template>
  <main
    class="pantalla"
    :style="definicion.fondo && { backgroundImage: `url(${definicion.fondo})` }"
  >
    <SeleccionControl v-if="eligiendo" :definicion="definicion" />
    <PartidaJuego v-else :definicion="definicion" :tipo="tipo" />
  </main>
</template>

<script setup>
/**
 * Pantalla común de los juegos migrados: elegir control → permiso → jugar → resultado.
 *
 * Definición de un juego (ejemplo: `games/snake-eater/definicion.js`):
 * - `slug`: el del catálogo, de donde salen el nombre y los controles que admite.
 * - `ancho`, `alto`: tamaño interno del juego, en píxeles.
 * - `cargarEscena`: importa una escena que extiende `EscenaJuego`.
 * - `objetivo`. Opcionales: `fondo` y `musica: { url, volumen }`.
 * - `controles[tipo]`: `crear()` y `resumen`, `instrucciones: [{ icono, texto }]`. Opcionales:
 *   `disponible()`, `nota`, `ayuda` (otra forma de empezar), `botones: [{ accion, icono, nombre }]`
 *   para jugar en pantalla y, en gestos, `etiquetas` para la vista de la cámara.
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PartidaJuego from './PartidaJuego.vue'
import SeleccionControl from './SeleccionControl.vue'

const props = defineProps({
  definicion: { type: Object, required: true },
})

const route = useRoute()
const eligiendo = computed(() => route.name === props.definicion.slug)
const tipo = computed(() => {
  const pedido = route.query.control
  return Object.hasOwn(props.definicion.controles, pedido) ? pedido : 'keyboard'
})
</script>

<style scoped>
.pantalla {
  min-height: 100dvh;
  background-color: #0b0f0a;
  background-position: center;
  background-size: cover;
  color: #fff;
}
</style>
