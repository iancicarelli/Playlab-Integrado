export const ANCHO = 768
export const ALTO = 512
export const SUELO = 452 // y de los pies del dinosaurio

export const DINO = { x: 60, ancho: 88, alto: 65 }
const CACTUS = { ancho: 46, alto: 58 }

const IMPULSO = 860 // px/s
const GRAVEDAD = 2400 // px/s²
const VELOCIDAD_INICIAL = 290 // px/s
const VELOCIDAD_MAXIMA = 620
const ACELERACION = 5 // px/s por cada segundo de carrera
const ESPERA_SALTO = 0.12 // s: un salto pedido justo antes de caer se hace al tocar el suelo
const PASO = 0.01 // s

/**
 * Reglas de Dino Rush, sin dibujo: la escena llama a `avanzar()` y pinta el resultado.
 * La velocidad sube con el tiempo; los cactus se juntan y, desde cierta velocidad, vienen de a dos.
 */
export default class Carrera {
  #azar
  #vy = 0
  #saltoPedido = 0
  #proximo = 0.8 // s hasta el siguiente cactus

  tiempo = 0 // s
  altura = 0 // px sobre el suelo
  velocidad = VELOCIDAD_INICIAL
  obstaculos = [] // { x, ancho, alto, cantidad, superado }
  puntos = 0
  chocado = false

  constructor(azar = Math.random) {
    this.#azar = azar
  }

  get enElAire() {
    return this.altura > 0
  }

  saltar() {
    this.#saltoPedido = ESPERA_SALTO
  }

  /** @param {number} ms - tiempo transcurrido */
  avanzar(ms) {
    // En pasos cortos: un cuadro lento no debe atravesar un cactus
    for (let resta = ms / 1000; resta > 1e-9 && !this.chocado; resta -= PASO) {
      this.#paso(Math.min(resta, PASO))
    }
  }

  #paso(s) {
    this.tiempo += s
    this.velocidad = Math.min(VELOCIDAD_MAXIMA, this.velocidad + ACELERACION * s)

    if (this.#saltoPedido > 0 && !this.enElAire) {
      this.#vy = IMPULSO
      this.#saltoPedido = 0
    }
    this.#saltoPedido -= s
    this.altura += this.#vy * s
    this.#vy -= GRAVEDAD * s
    if (this.altura <= 0) {
      this.altura = 0
      this.#vy = 0
    }

    this.#proximo -= s
    if (this.#proximo <= 0) this.#ponerCactus()

    for (const cactus of this.obstaculos) {
      cactus.x -= this.velocidad * s
      if (!cactus.superado && cactus.x + cactus.ancho < DINO.x) {
        cactus.superado = true
        this.puntos++
      }
      if (this.#toca(cactus)) this.chocado = true
    }
    this.obstaculos = this.obstaculos.filter(({ x, ancho }) => x + ancho > 0)
  }

  #ponerCactus() {
    const avance = (this.velocidad - VELOCIDAD_INICIAL) / (VELOCIDAD_MAXIMA - VELOCIDAD_INICIAL)
    const cantidad = avance > 0.3 && this.#azar() < 0.4 ? 2 : 1
    const escala = 0.85 + this.#azar() * 0.3
    this.obstaculos.push({
      x: ANCHO,
      ancho: CACTUS.ancho * escala * cantidad,
      alto: CACTUS.alto * escala,
      cantidad,
      superado: false,
    })
    // Siempre queda tiempo para caer y reaccionar: un salto dura 0,72 s
    const minimo = 1.4 - 0.3 * avance
    this.#proximo = minimo + this.#azar() * (1.2 - 0.5 * avance)
  }

  /** Los márgenes perdonan los roces: las figuras no llenan su recuadro. */
  #toca({ x, ancho, alto }) {
    return (
      DINO.x + DINO.ancho * 0.8 > x + ancho * 0.1 &&
      DINO.x + DINO.ancho * 0.2 < x + ancho * 0.9 &&
      this.altura < alto * 0.9
    )
  }
}
