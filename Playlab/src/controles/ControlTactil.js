import Control from './Control'

const DISTANCIA_DESLIZAR = 24 // px
const ESPERA_MANTENER = 200 // ms

// Elementos bloqueados: puede haber dos controles activos a la vez (el del juego y el del menú) y
// detenerse en cualquier orden. El valor original vuelve cuando termina el último.
const bloqueos = new WeakMap()

function bloquearDesplazamiento(elemento) {
  const bloqueo = bloqueos.get(elemento) ?? { usos: 0, previo: elemento.style.touchAction }
  bloqueo.usos++
  bloqueos.set(elemento, bloqueo)
  elemento.style.touchAction = 'none'
}

function liberarDesplazamiento(elemento) {
  const bloqueo = bloqueos.get(elemento)
  if (--bloqueo.usos > 0) return
  bloqueos.delete(elemento)
  elemento.style.touchAction = bloqueo.previo
}

/**
 * Deslizar da una dirección y tocar da 'accion'.
 *
 * - La dirección se avisa al superar la distancia mínima, sin esperar a que se levante el dedo, y se
 *   puede cambiar en el mismo trazo.
 * - Un toque breve avisa al levantar el dedo; si se mantiene quieto, 'accion' dura hasta
 *   soltarlo o hasta que empieza a deslizar.
 *
 * Con `desliza: false` solo hay 'accion', y empieza al apoyar el dedo: para juegos de un botón, donde
 * esperar a distinguir un deslizamiento se nota.
 *
 * Usa toda la página por defecto, así el dedo no tiene que tapar el juego.
 */
export default class ControlTactil extends Control {
  #elemento
  #ventana
  #desliza
  #escucha = null
  #dedos = new Map() // pointerId -> { x, y, nombre, espera }

  constructor(elemento = document.documentElement, ventana = window, { desliza = true } = {}) {
    super()
    this.#elemento = elemento
    this.#ventana = ventana
    this.#desliza = desliza
  }

  iniciar() {
    if (this.#escucha) return
    this.#escucha = new AbortController()
    const { signal } = this.#escucha
    this.#elemento.addEventListener('pointerdown', (e) => this.#alTocar(e), { signal })
    this.#ventana.addEventListener('pointermove', (e) => this.#alMover(e), { signal })
    this.#ventana.addEventListener('pointerup', (e) => this.#alLevantar(e), { signal })
    this.#ventana.addEventListener('pointercancel', (e) => this.#olvidar(e.pointerId), { signal })
    this.#ventana.addEventListener('blur', () => this.#olvidarTodos(), { signal })

    // Evita que la página se desplace o haga zoom al deslizar
    bloquearDesplazamiento(this.#elemento)
    this.cambiarEstado('listo')
  }

  detener() {
    if (this.#escucha) {
      this.#escucha.abort()
      this.#escucha = null
      liberarDesplazamiento(this.#elemento)
    }
    this.#olvidarTodos()
    super.detener()
  }

  #alTocar(evento) {
    if (evento.button > 0) return
    // Los botones y enlaces de la página conservan su función
    if (evento.target?.closest?.('button, a, input, textarea, select')) return

    const { pointerId, clientX: x, clientY: y } = evento
    const dedo = { x, y, nombre: null, espera: null }
    this.#dedos.set(pointerId, dedo)
    if (this.#desliza) {
      dedo.espera = setTimeout(() => this.#asignar(pointerId, dedo, 'accion'), ESPERA_MANTENER)
    } else {
      this.#asignar(pointerId, dedo, 'accion')
    }
  }

  #alMover(evento) {
    const dedo = this.#dedos.get(evento.pointerId)
    if (!dedo || !this.#desliza) return

    const dx = evento.clientX - dedo.x
    const dy = evento.clientY - dedo.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < DISTANCIA_DESLIZAR) return

    const horizontal = Math.abs(dx) > Math.abs(dy)
    const nombre = horizontal ? (dx > 0 ? 'derecha' : 'izquierda') : dy > 0 ? 'abajo' : 'arriba'
    dedo.x = evento.clientX
    dedo.y = evento.clientY
    this.#asignar(evento.pointerId, dedo, nombre)
  }

  #alLevantar({ pointerId }) {
    const dedo = this.#dedos.get(pointerId)
    if (!dedo) return
    if (!dedo.nombre) this.#asignar(pointerId, dedo, 'accion')
    this.#olvidar(pointerId)
  }

  #asignar(pointerId, dedo, nombre) {
    clearTimeout(dedo.espera)
    if (dedo.nombre === nombre) return
    if (dedo.nombre) this.terminar(dedo.nombre, pointerId)
    dedo.nombre = nombre
    this.empezar(nombre, pointerId)
  }

  #olvidar(pointerId) {
    const dedo = this.#dedos.get(pointerId)
    if (!dedo) return
    clearTimeout(dedo.espera)
    this.#dedos.delete(pointerId)
    if (dedo.nombre) this.terminar(dedo.nombre, pointerId)
  }

  #olvidarTodos() {
    for (const pointerId of [...this.#dedos.keys()]) this.#olvidar(pointerId)
  }
}
