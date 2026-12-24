import Phaser from 'phaser'
import { P } from '@/arte/paleta'
import { rotulo } from '@/arte/pincel'
import { useAudioStore } from '@/services/AudioStore'

const SACUDIDA = 0.25 // s
/** Segundos que se ve el choque antes de llamar a `terminar()`. */
export const FINAL = 0.6
const COLORES = Object.fromEntries(
  Object.entries(P).map(([nombre, valor]) => [nombre, parseInt(valor.slice(1), 16)]),
)

const { loadEffect, playEffect, playTone } = useAudioStore()

/**
 * Base de la escena de cada juego. La subclase implementa los métodos habituales de Phaser
 * (`preload`, `create`, `update`) y `alActuar()`, y avisa con `sumar()` y `terminar()`.
 *
 * No sabe si una acción vino de una tecla, una mano o la voz. Tampoco se ocupa del menú, la pausa ni
 * el resultado: de eso se encarga `PartidaJuego.vue`.
 *
 * Se dibuja a 384×256, la mitad de las medidas de las reglas, y siempre en píxeles enteros.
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

  /**
   * Registra un dibujo de `src/arte/` como textura y devuelve su clave. Phaser las conserva entre
   * partidas, así que cada uno se dibuja una sola vez.
   * @param {() => HTMLCanvasElement} crear
   */
  textura(clave, crear) {
    if (!this.textures.exists(clave)) this.textures.addImage(clave, crear())
    return clave
  }

  /** Imagen de un dibujo, ubicada por su esquina superior izquierda. */
  dibujo(x, y, clave, crear) {
    return this.add.image(x, y, this.textura(clave, crear)).setOrigin(0)
  }

  /** Cartel con la letra de los títulos. Se cambia con `escribir()`. */
  cartel(x, y, alto, color) {
    const imagen = this.add.image(x, y, '__DEFAULT').setVisible(false)
    return imagen.setOrigin(0).setData({ x, alto, color })
  }

  /** Cambia el texto de un cartel; vacío, lo oculta. `alinear`: 0 izquierda, 0.5 centro, 1 derecha. */
  escribir(cartel, texto, alinear = 0.5) {
    if (cartel.getData('texto') === texto) return
    cartel.setData('texto', texto).setVisible(texto !== '')
    if (texto === '') return
    const { x, alto, color } = cartel.data.values
    const clave = `rotulo-${alto}-${color}-${texto}`
    cartel.setTexture(this.textura(clave, () => rotulo(texto, alto, color)))
    cartel.x = Math.round(x - cartel.width * alinear) // centrado, pero en píxeles enteros
  }

  /** Capa que se repite hacia los lados: se mueve con `tilePositionX`. */
  capa(y, clave, crear) {
    const { width, height } = this.textures.get(this.textura(clave, crear)).getSourceImage()
    return this.add.tileSprite(0, y, width, height, clave).setOrigin(0)
  }

  /** Pincel de `arte/pincel.js` para lo que cambia en cada cuadro: polvo, humo, luces. */
  pincel() {
    const g = this.add.graphics()
    const r = (x, y, ancho, alto, color) =>
      g.fillStyle(COLORES[color]).fillRect(Math.round(x), Math.round(y), ancho, alto)
    return {
      limpiar: () => g.clear(),
      r,
      c(x, y, radio, color) {
        for (let i = -radio; i <= radio; i++) {
          const m = Math.round(Math.sqrt(radio * radio + radio - i * i))
          r(Math.round(x) - m, Math.round(y) + i, 2 * m + 1, 1, color)
        }
      },
    }
  }

  /** Sacudida del choque: `t` son los segundos desde el golpe. No ocurre con movimiento reducido. */
  sacudir(t) {
    const activa = t < SACUDIDA && !matchMedia('(prefers-reduced-motion: reduce)').matches
    this.cameras.main.scrollX = activa ? Math.round(Math.sin(t * 90) * 3) : 0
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
