<template>
  <main class="pantalla" :data-juego="definicion.slug">
    <SeleccionControl v-if="eligiendo" :definicion="definicion" />
    <PartidaJuego v-else :definicion="definicion" :tipo="tipo" />
  </main>
</template>

<script setup>
/**
 * Pantalla común de los juegos: elegir control → permiso → jugar → resultado.
 *
 * Definición de un juego (ejemplo: `games/snake-eater/definicion.js`):
 * - `slug`: el del catálogo, de donde salen el nombre y los controles que admite.
 * - `ancho`, `alto`: tamaño del dibujo, en píxeles: 384×256.
 * - `cargarEscena`: importa una escena que extiende `EscenaJuego`.
 * - `objetivo`. Opcional: `musica: { url, volumen }`.
 * - `controles[tipo]`: `crear()` y `resumen`, `instrucciones: [{ dibujo, texto }]`. Opcionales:
 *   `disponible()`, `nota`, `ayuda` (otra forma de empezar), `toque` (qué hacer con el dedo),
 *   `botones: [{ accion, dibujo, nombre }]` para jugar en pantalla y, en gestos, `etiquetas` para
 *   la vista de la cámara. `dibujo` es un nombre de `arte/dibujos.js`.
 *
 * Los colores de la máquina de cada juego están más abajo.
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
  --cuerpo: var(--color-naranja);
  --luz: var(--color-ambar);
  --sombra: var(--color-rojo2);
  --letrero: var(--color-amarillo);
  --letrero-sombra: var(--color-ambar);
  --ambiente: var(--color-rojo1);
}

.pantalla[data-juego='snake-eater'] {
  --cuerpo: var(--color-verde2);
  --luz: var(--color-verde3);
  --sombra: var(--color-verde1);
  --letrero: var(--color-verde3);
  --letrero-sombra: var(--color-verde2);
  --ambiente: var(--color-verde0);
}

.pantalla[data-juego='ufo-evader'] {
  --cuerpo: var(--color-azul2);
  --luz: var(--color-cian);
  --sombra: var(--color-azul1);
  --letrero: var(--color-cian);
  --letrero-sombra: var(--color-azul2);
  --ambiente: var(--color-azul0);
}

.pantalla[data-juego='simon-gesture'] {
  --cuerpo: var(--color-ambar);
  --luz: var(--color-amarillo);
  --sombra: var(--color-cafe2);
  --letrero: var(--color-amarillo);
  --letrero-sombra: var(--color-ambar);
  --ambiente: var(--color-cafe1);
}
</style>
