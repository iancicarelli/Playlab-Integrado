import Control from '@/controles/Control'

const NOMBRES = { up: 'arriba', down: 'abajo', left: 'izquierda', right: 'derecha' }
const INTERVALO = 75 // ms: la mitad de un paso de la serpiente

/**
 * Presenta los controladores antiguos de voz y gestos con el contrato de `src/controles/`.
 * Temporal: se retira cuando existan los módulos comunes (2.2 y 2.3 del plan).
 *
 * Consulta la dirección vigente y la repite mientras no cambie, en lugar de avisar cada cambio: al
 * mover la mano se detectan gestos intermedios que llenarían la cola de giros y dejarían fuera el
 * definitivo.
 */
export default class AdaptadorDireccion extends Control {
  #controlador
  #temporizador = null

  /** @param {object} controlador - VoiceController o GestureController */
  constructor(controlador) {
    super()
    this.#controlador = controlador
  }

  iniciar() {
    if (this.#temporizador) return
    this.#controlador.init()
    this.#temporizador = setInterval(() => {
      const nombre = NOMBRES[this.#controlador.getDirection()]
      if (!nombre) return
      this.terminarTodo()
      this.empezar(nombre, this)
    }, INTERVALO)
  }

  detener() {
    if (this.#temporizador) {
      clearInterval(this.#temporizador)
      this.#temporizador = null
      this.#controlador.destroy()
    }
    super.detener()
  }
}
