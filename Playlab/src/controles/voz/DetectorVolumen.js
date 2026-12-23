const CALIBRACION = 1500 // ms
const MARGEN = 12 // dB sobre el ruido ambiente para empezar
const HISTERESIS = 5 // dB menos para terminar: evita cortes mientras se sostiene la voz
const RUIDO_MINIMO = -60 // dB: en un silencio total, un roce no debe contar como voz
const ADAPTACION = 0.02 // cuánto sigue el ruido ambiente en cada muestra sin voz

/** Decide si hay voz comparando el volumen con el ruido del lugar. Trabaja en decibelios (≤ 0). */
export default class DetectorVolumen {
  #muestras = []
  #desde = null
  #ruido = null
  activo = false

  get calibrado() {
    return this.#ruido !== null
  }

  /** Volumen necesario para actuar; `null` mientras calibra. */
  get umbral() {
    return this.calibrado ? this.#ruido + MARGEN : null
  }

  /**
   * @param {number} decibelios
   * @param {number} ahora - ms
   */
  agregar(decibelios, ahora) {
    const nivel = Math.max(decibelios, RUIDO_MINIMO)
    if (!this.calibrado) {
      this.#calibrar(nivel, ahora)
      return
    }

    this.activo = nivel >= this.umbral - (this.activo ? HISTERESIS : 0)
    // Si se habló durante la calibración, el umbral quedó alto y así vuelve a bajar
    if (!this.activo) this.#ruido += (nivel - this.#ruido) * ADAPTACION
  }

  #calibrar(nivel, ahora) {
    this.#desde ??= ahora
    this.#muestras.push(nivel)
    if (ahora - this.#desde < CALIBRACION) return
    // La mediana descarta golpes sueltos
    this.#ruido = this.#muestras.sort((a, b) => a - b)[Math.floor(this.#muestras.length / 2)]
    this.#muestras = []
  }
}
