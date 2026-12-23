import Control from './Control'

// `code` es la posición física: WASD funciona igual en teclados con otra distribución
const TECLAS = {
  ArrowUp: 'arriba',
  KeyW: 'arriba',
  ArrowDown: 'abajo',
  KeyS: 'abajo',
  ArrowLeft: 'izquierda',
  KeyA: 'izquierda',
  ArrowRight: 'derecha',
  KeyD: 'derecha',
  Space: 'accion',
}

export default class ControlTeclado extends Control {
  #ventana
  #teclas
  #escucha = null

  /** @param {Record<string, string>} [teclas] - acción de cada `code` */
  constructor(ventana = window, teclas = TECLAS) {
    super()
    this.#ventana = ventana
    this.#teclas = teclas
  }

  iniciar() {
    if (this.#escucha) return
    this.#escucha = new AbortController()
    const { signal } = this.#escucha
    this.#ventana.addEventListener('keydown', (e) => this.#alPresionar(e), { signal })
    this.#ventana.addEventListener('keyup', (e) => this.#alSoltar(e), { signal })
    // Sin foco no llega el keyup: la acción quedaría pegada
    this.#ventana.addEventListener('blur', () => this.terminarTodo(), { signal })
    this.cambiarEstado('listo')
  }

  detener() {
    this.#escucha?.abort()
    this.#escucha = null
    super.detener()
  }

  #alPresionar(evento) {
    const nombre = this.#teclas[evento.code]
    if (!nombre || evento.ctrlKey || evento.altKey || evento.metaKey) return
    if (evento.target?.closest?.('input, textarea, select')) return
    // Espacio debe seguir activando el botón o enlace que tenga el foco
    if (nombre === 'accion' && evento.target?.closest?.('button, a')) return

    evento.preventDefault() // evita que la página se desplace
    if (!evento.repeat) this.empezar(nombre, evento.code)
  }

  #alSoltar(evento) {
    const nombre = this.#teclas[evento.code]
    if (nombre) this.terminar(nombre, evento.code)
  }
}
