export const ANCHO = 768
export const ALTO = 512
export const OVNI = { x: 150, radio: 26 }

export const GRAVEDAD = 900 // px/s²
export const EMPUJE = 1700
export const VELOCIDAD_MAXIMA = 380 // px/s
const PUNTOS_DIFICULTAD_MAXIMA = 25
const PASO = 0.01 // s

const mezclar = (desde, hasta, t) => desde + (hasta - desde) * t

/**
 * Reglas de UFO Evader, sin dibujo. La nave flota hasta el primer impulso: con voz o gestos, el
 * jugador necesita un momento. Con cada asteroide esquivado, los siguientes son más grandes, rápidos
 * y seguidos, hasta los 25 puntos.
 */
export default class Vuelo {
  #azar
  #vy = 0
  #proximo = 0.4 // s hasta el siguiente asteroide

  y = ALTO / 2
  impulsando = false
  despego = false
  asteroides = [] // { x, y, radio, velocidad, giro, superado }
  puntos = 0
  chocado = false

  constructor(azar = Math.random) {
    this.#azar = azar
  }

  get dificultad() {
    return Math.min(1, this.puntos / PUNTOS_DIFICULTAD_MAXIMA)
  }

  impulsar(activo) {
    this.impulsando = activo
    if (activo) this.despego = true
  }

  /** @param {number} ms - tiempo transcurrido */
  avanzar(ms) {
    if (!this.despego) return
    for (let resta = ms / 1000; resta > 1e-9 && !this.chocado; resta -= PASO) {
      this.#paso(Math.min(resta, PASO))
    }
  }

  #paso(s) {
    const aceleracion = GRAVEDAD - (this.impulsando ? EMPUJE : 0)
    this.#vy = Math.max(-VELOCIDAD_MAXIMA, Math.min(VELOCIDAD_MAXIMA, this.#vy + aceleracion * s))
    this.y += this.#vy * s
    if (this.y < OVNI.radio || this.y > ALTO - OVNI.radio) this.chocado = true

    this.#proximo -= s
    if (this.#proximo <= 0) this.#ponerAsteroide()

    for (const asteroide of this.asteroides) {
      asteroide.x -= asteroide.velocidad * s
      if (!asteroide.superado && asteroide.x + asteroide.radio < OVNI.x - OVNI.radio) {
        asteroide.superado = true
        this.puntos++
      }
      // Más chico que el dibujo: perdona los roces
      const alcance = asteroide.radio + OVNI.radio * 0.55
      if (Math.hypot(asteroide.x - OVNI.x, asteroide.y - this.y) < alcance) this.chocado = true
    }
    this.asteroides = this.asteroides.filter(({ x, radio }) => x + radio > 0)
  }

  #ponerAsteroide() {
    const d = this.dificultad
    const radio = mezclar(35, 62, d) * mezclar(0.95, 1.15, this.#azar())
    this.asteroides.push({
      x: ANCHO + radio,
      y: mezclar(radio, ALTO - radio, this.#azar()),
      radio,
      velocidad: mezclar(160, 320, d),
      giro: mezclar(-2.4, 2.4, this.#azar()), // rad/s
      superado: false,
    })
    // Con menos de 1,4 s, dos asteroides opuestos podían no dejar paso
    this.#proximo = mezclar(2.3, 1.4, d)
  }
}
