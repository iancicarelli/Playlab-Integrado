<template>
  <div class="snake-game-container">
    <GameSnakeHUD />
    <div id="snake-game"></div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import createPhaserGame from './core/Game'
import GameSnakeHUD from './components/GameSnakeHUD.vue'

const props = defineProps({
  /** Control ya iniciado. Lo apaga quien lo creó: sigue activo al reiniciar la partida. */
  control: { type: Object, required: true },
})

let gameInstance = null

onMounted(() => {
  gameInstance = createPhaserGame('snake-game', props.control)
})

onBeforeUnmount(() => gameInstance.destroy(true))
</script>

<style scoped>
.snake-game-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #000;
  /* Tablero de 768×512 más el borde, reducido si no cabe en la pantalla */
  width: min(100%, 776px, 144dvh);
}

#snake-game {
  z-index: 1;
  width: 100%;
  aspect-ratio: 3 / 2;
}
</style>
