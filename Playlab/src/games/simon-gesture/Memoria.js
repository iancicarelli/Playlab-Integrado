const ANTES_DE_MOSTRAR = 700 // ms
const ENTRE_GESTOS = 250
const DESPUES_DE_ACERTAR = 1000
const DESPUES_DE_FALLAR = 1300
export const PLAZO = 8000 // ms para cada gesto
export const VIDAS = 3

/**
 * Reglas de Simon, sin dibujo: muestra una secuencia, la oculta y espera que el jugador la repita.
 * Cada ronda agrega un gesto. Un error o quedarse sin tiempo cuesta una vida y repite la muestra.
 *
 * Nunca hay dos gestos iguales seguidos: así no hace falta bajar la mano entre uno y otro.
 */
export default class Memoria {
  #gestos
  #avisos
  #azar
  #tiempo = 0 // ms en la fase actual
  #indice = 0 // gesto que se está mostrando
  #sostenido = null

  /** 'mostrar', 'repetir', 'bien', 'mal' o 'fin' */
  fase = 'mostrar'
  secuencia = []
  paso = 0 // gestos ya repetidos
  rondas = 0 // completadas
  vidas = VIDAS

  /**
   * @param {string[]} gestos
   * @param {{ alMostrar?: (gesto: string) => void, alAcertar?: (gesto: string) => void, alFallar?: () => void, alCompletar?: () => void }} [avisos]
   */
  constructor(gestos, avisos = {}, azar = Math.random) {
    this.#gestos = gestos
    this.#avisos = avisos
    this.#azar = azar
    this.#agregar()
  }

  /** Gesto que se muestra ahora, o `null`. */
  get visible() {
    if (this.fase !== 'mostrar' || this.#tiempo < ANTES_DE_MOSTRAR) return null
    const enTurno = (this.#tiempo - ANTES_DE_MOSTRAR) % (this.#duracion + ENTRE_GESTOS)
    return enTurno < this.#duracion ? this.secuencia[this.#indice] : null
  }

  /** Parte del plazo que queda, de 1 a 0. */
  get restante() {
    return this.fase === 'repetir' ? Math.max(0, 1 - this.#tiempo / PLAZO) : 1
  }

  /** Las secuencias largas se muestran más rápido. */
  get #duracion() {
    return Math.max(450, 900 - this.secuencia.length * 45)
  }

  /** @param {number} ms - tiempo transcurrido */
  avanzar(ms) {
    this.#tiempo += ms
    if (this.fase === 'mostrar') this.#mostrar()
    else if (this.fase === 'repetir' && this.#tiempo >= PLAZO) this.#fallar()
    else if (this.fase === 'bien' && this.#tiempo >= DESPUES_DE_ACERTAR) {
      this.#agregar()
      this.#pasarA('mostrar')
    } else if (this.fase === 'mal' && this.#tiempo >= DESPUES_DE_FALLAR) {
      this.#pasarA(this.vidas > 0 ? 'mostrar' : 'fin')
    }
  }

  /**
   * @param {string} gesto
   * @param {boolean} [previo] - ya lo hacía antes de jugar o de la pausa: no cuenta como error
   */
  presionar(gesto, previo = false) {
    this.#sostenido = gesto
    if (this.fase !== 'repetir') return
    if (gesto === this.secuencia[this.paso]) this.#acertar(gesto)
    else if (!previo) this.#fallar()
  }

  soltar(gesto) {
    if (this.#sostenido === gesto) this.#sostenido = null
  }

  #mostrar() {
    const turno = this.#duracion + ENTRE_GESTOS
    const indice = Math.floor((this.#tiempo - ANTES_DE_MOSTRAR) / turno)
    if (indice >= this.secuencia.length) {
      this.paso = 0
      this.#pasarA('repetir')
      // Quien ya tenía la mano lista no debe bajarla y repetir
      if (this.#sostenido === this.secuencia[0]) this.#acertar(this.#sostenido)
    } else if (indice > this.#indice) {
      this.#indice = indice
      this.#avisos.alMostrar?.(this.secuencia[indice])
    }
  }

  #acertar(gesto) {
    this.paso++
    this.#tiempo = 0
    this.#avisos.alAcertar?.(gesto)
    if (this.paso < this.secuencia.length) return
    this.rondas++
    this.#pasarA('bien')
    this.#avisos.alCompletar?.()
  }

  #fallar() {
    this.vidas--
    this.#pasarA('mal')
    this.#avisos.alFallar?.()
  }

  #pasarA(fase) {
    this.fase = fase
    this.#tiempo = 0
    this.#indice = -1
  }

  #agregar() {
    const posibles = this.#gestos.filter((gesto) => gesto !== this.secuencia.at(-1))
    this.secuencia.push(posibles[Math.floor(this.#azar() * posibles.length)])
    this.#indice = -1
  }
}
