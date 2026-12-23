/**
 * Contrato común de los controles. No depende de Phaser ni de Vue.
 *
 *   const control = crearTecladoYTactil()
 *   control.alActuar(({ nombre, fase }) => { ... })
 *   control.iniciar()
 *   control.detener()
 *
 * - `nombre`: 'arriba', 'abajo', 'izquierda', 'derecha' o 'accion'. Los gestos admiten otros.
 * - `fase`: 'inicio' al empezar y 'fin' al soltar. Todo 'inicio' tiene su 'fin', también al detener.
 *
 * `estado` va de 'detenido' a 'listo', pasando por 'permiso', 'cargando' o 'calibrando' si usa cámara
 * o micrófono. Si algo falla queda en 'error', con el motivo en `error`; `iniciar()` permite
 * reintentar. `alCambiarEstado()` avisa cada cambio.
 *
 * `alActuar()` y `alCambiarEstado()` devuelven una función que quita ese callback. `detener()` quita los listeners y los callbacks, y se puede llamar más de una vez. Para volver a
 * usar el control hay que registrar de nuevo `alActuar()`.
 *
 * Las subclases implementan `iniciar()`, amplían `detener()` y avisan con `empezar()` y `terminar()`.
 */
export default class Control {
  #callbacks = new Set()
  #callbacksEstado = new Set()
  #activas = new Map() // nombre -> fuentes que la mantienen (tecla, dedo...)

  estado = 'detenido'
  error = null

  iniciar() {
    throw new Error('iniciar() no implementado')
  }

  alActuar(callback) {
    this.#callbacks.add(callback)
    return () => this.#callbacks.delete(callback)
  }

  /** Acciones que se mantienen ahora. Sirve al empezar una partida: su 'inicio' ya pasó. */
  get enCurso() {
    return [...this.#activas.keys()]
  }

  alCambiarEstado(callback) {
    this.#callbacksEstado.add(callback)
    return () => this.#callbacksEstado.delete(callback)
  }

  detener() {
    this.terminarTodo()
    this.#callbacks.clear()
    this.#callbacksEstado.clear()
    this.estado = 'detenido'
    this.error = null
  }

  cambiarEstado(estado, error = null) {
    this.estado = estado
    this.error = error
    for (const callback of [...this.#callbacksEstado]) callback(estado, error)
  }

  /** Si otra fuente ya mantiene la acción, no se avisa de nuevo. */
  empezar(nombre, fuente) {
    const fuentes = this.#activas.get(nombre)
    if (fuentes) {
      fuentes.add(fuente)
      return
    }
    this.#activas.set(nombre, new Set([fuente]))
    this.#avisar(nombre, 'inicio')
  }

  /** La acción termina cuando la suelta la última fuente. */
  terminar(nombre, fuente) {
    const fuentes = this.#activas.get(nombre)
    if (!fuentes?.delete(fuente) || fuentes.size > 0) return
    this.#activas.delete(nombre)
    this.#avisar(nombre, 'fin')
  }

  terminarTodo() {
    const nombres = [...this.#activas.keys()]
    this.#activas.clear()
    nombres.forEach((nombre) => this.#avisar(nombre, 'fin'))
  }

  #avisar(nombre, fase) {
    for (const callback of [...this.#callbacks]) callback({ nombre, fase })
  }
}
