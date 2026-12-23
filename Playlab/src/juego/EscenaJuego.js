import Phaser from 'phaser'
import { useAudioStore } from '@/services/AudioStore'

const { loadEffect, playEffect, playTone } = useAudioStore()

/**
 * Base de la escena de cada juego. La subclase implementa los métodos habituales de Phaser
 * (`preload`, `create`, `update`) y `alActuar()`, y avisa con `sumar()` y `terminar()`.
 *
 * No sabe si una acción vino de una tecla, una mano o la voz. Tampoco se ocupa del menú, la pausa ni
 * el resultado: de eso se encarga `PartidaJuego.vue`.
 *
 * `create()` debe dejar todo como al inicio: Phaser reutiliza la escena en cada partida.
 */
export default class EscenaJuego extends Phaser.Scene {
  #efectos = {}

  constructor() {
    super('juego')
  }

  init() {
    this.puntaje = 0
    // El tablero se ve durante la cuenta regresiva, pero no corre hasta que termina
    this.events.once(Phaser.Scenes.Events.CREATE, () => {
      this.scene.pause()
      this.registry.get('avisos').alCargar()
    })
  }

  /**
   * Recibe `{ nombre, fase, previa }`, con fase 'inicio' o 'fin'. Solo se llama mientras se juega.
   * `previa` indica que la acción ya se mantenía al empezar o al volver de la pausa.
   */
  alActuar() {}

  sumar(puntos) {
    this.puntaje += puntos
    this.registry.get('avisos').alPuntuar(this.puntaje)
  }

  terminar() {
    this.registry.get('avisos').alTerminar()
  }

  /** @param {Record<string, { url: string, volumen?: number }>} efectos */
  cargarEfectos(efectos) {
    this.#efectos = efectos
    for (const { url } of Object.values(efectos)) loadEffect(url)
  }

  /** Texto con la letra del sitio: Phaser usa Courier si no se indica otra. */
  texto(x, y, contenido, fontSize) {
    const fontFamily = getComputedStyle(document.body).fontFamily
    return this.add.text(x, y, contenido, { fontFamily, fontSize, color: '#fff' })
  }

  /** Nota breve, sin archivo de sonido. */
  tono(frecuencia, ms) {
    playTone(frecuencia, ms)
  }

  sonar(nombre) {
    const { url, volumen } = this.#efectos[nombre]
    playEffect(url, volumen)
  }
}
