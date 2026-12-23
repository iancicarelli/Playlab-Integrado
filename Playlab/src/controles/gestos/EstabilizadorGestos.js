const CONFIRMAR = 100 // ms
const TOLERANCIA = 0.2 // parte de `confirmar` que un gesto nuevo puede dejar de verse
const SOLTAR = 250 // ms sin verlo para darlo por terminado

/**
 * Filtra lo que se detecta en cada cuadro. Al pasar de un gesto a otro aparecen formas intermedias,
 * y a veces un cuadro suelto falla: solo cuenta lo que se mantiene.
 */
export default class EstabilizadorGestos {
  #actual = null
  #vistoPorUltimaVez = 0
  #candidato = null
  #candidatoDesde = 0
  #candidatoVisto = 0
  #confirmar

  /** @param {number} [confirmar] - ms que debe durar un gesto nuevo */
  constructor(confirmar = CONFIRMAR) {
    this.#confirmar = confirmar
  }

  /**
   * @param {string|null} gesto - lo detectado en este cuadro
   * @param {number} ahora - ms
   * @returns {string|null} el gesto vigente
   */
  agregar(gesto, ahora) {
    if (gesto && gesto === this.#actual) {
      this.#vistoPorUltimaVez = ahora
      this.#candidato = null
      return this.#actual
    }

    const pestaneo =
      !gesto && this.#candidato && ahora - this.#candidatoVisto <= this.#confirmar * TOLERANCIA
    if (gesto) this.#candidatoVisto = ahora

    if (gesto !== this.#candidato && !pestaneo) {
      this.#candidato = gesto
      this.#candidatoDesde = ahora
    } else if (gesto && ahora - this.#candidatoDesde >= this.#confirmar) {
      this.#actual = gesto
      this.#vistoPorUltimaVez = ahora
      this.#candidato = null
      return this.#actual
    }

    if (this.#actual && ahora - this.#vistoPorUltimaVez >= SOLTAR) this.#actual = null
    return this.#actual
  }
}
