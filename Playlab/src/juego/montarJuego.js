import Phaser from 'phaser'

/**
 * Crea el juego de Phaser dentro de `contenedor` y devuelve cómo manejarlo.
 *
 * @param {HTMLElement} contenedor
 * @param {{ Escena: typeof import('./EscenaJuego').default, ancho: number, alto: number }} juego
 * @param {{ alCargar: () => void, alPuntuar: (total: number) => void, alTerminar: () => void }} avisos
 */
export default function montarJuego(contenedor, { Escena, ancho, alto }, avisos) {
  let usado = false
  let corriendo = false

  const alCargar = () => {
    if (corriendo) escena().scene.resume() // la cuenta terminó antes que la carga
    avisos.alCargar()
  }

  const juego = new Phaser.Game({
    type: Phaser.AUTO,
    parent: contenedor,
    width: ancho,
    height: alto,
    // El fondo lo pone la pantalla de la máquina. Con un lienzo opaco, Chromium deja una franja vacía
    // junto a la ventana en el teléfono
    transparent: true,
    pixelArt: true, // sin suavizado
    banner: false,
    audio: { noAudio: true }, // el sonido va por AudioStore
    // Las teclas y toques llegan como acciones desde `src/controles/`
    input: { keyboard: false, mouse: false, touch: false },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    callbacks: { preBoot: (nuevo) => nuevo.registry.set('avisos', { ...avisos, alCargar }) },
    scene: Escena,
  })

  const escena = () => juego.scene.getScene('juego')

  return {
    /** Deja el tablero listo para una partida nueva. */
    reiniciar() {
      if (usado) escena().scene.restart()
      usado = true
    },
    correr() {
      corriendo = true
      escena().scene.resume()
    },
    detener() {
      corriendo = false
      escena().scene.pause()
    },
    actuar: (accion) => escena().alActuar(accion),
    destruir: () => juego.destroy(true),
  }
}
