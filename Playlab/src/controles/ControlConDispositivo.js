import Control from './Control'
import ErrorDeControl from './ErrorDeControl'

/**
 * Recursos abiertos entre un inicio y su cierre. Lo que se registra con `alCerrar()` se libera
 * siempre: también si el recurso llega cuando la sesión ya se cerró, por ejemplo porque el jugador
 * salió mientras el navegador pedía el permiso.
 */
class Sesion {
  abierta = true
  #limpiezas = []

  alCerrar(limpieza) {
    if (this.abierta) this.#limpiezas.push(limpieza)
    else limpieza()
  }

  cerrar() {
    if (!this.abierta) return
    this.abierta = false
    for (const limpieza of this.#limpiezas.reverse()) {
      // Una limpieza que falla no debe dejar encendido el resto
      try {
        limpieza()
      } catch (error) {
        console.error('Error al cerrar un control:', error)
      }
    }
  }
}

/**
 * Base de los controles con cámara o micrófono: permisos, errores y apagado.
 * Las subclases implementan `abrir(sesion)` y registran en ella todo lo que haya que apagar.
 */
export default class ControlConDispositivo extends Control {
  #dispositivo
  #sesion = null

  /** @param {'camara'|'microfono'} dispositivo */
  constructor(dispositivo) {
    super()
    this.#dispositivo = dispositivo
  }

  async abrir() {
    throw new Error('abrir() no implementado')
  }

  /** No rechaza: los fallos se avisan con el estado 'error'. */
  async iniciar() {
    if (this.#sesion) return
    const sesion = new Sesion()
    this.#sesion = sesion
    this.cambiarEstado('permiso')
    try {
      await this.abrir(sesion)
      if (sesion.abierta) this.cambiarEstado('listo')
    } catch (error) {
      this.fallar(sesion, error)
    }
  }

  detener() {
    this.#sesion?.cerrar()
    this.#sesion = null
    super.detener()
  }

  /** Apaga todo y avisa el error. Conserva los callbacks, para poder reintentar. */
  fallar(sesion, error) {
    if (!sesion.abierta) return
    sesion.cerrar()
    this.#sesion = null
    this.terminarTodo()
    this.cambiarEstado('error', ErrorDeControl.desde(error, this.#dispositivo))
  }

  /** Pide la cámara o el micrófono y deja registrado su apagado. */
  async pedirFlujo(sesion, restricciones) {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new ErrorDeControl('no-compatible', this.#dispositivo)
    }
    const flujo = await navigator.mediaDevices.getUserMedia(restricciones)
    const pistas = flujo.getTracks()
    sesion.alCerrar(() => pistas.forEach((pista) => pista.stop()))

    // Se desconectó el aparato o se quitó el permiso. `stop()` no dispara este evento.
    const alTerminar = () =>
      this.fallar(sesion, new ErrorDeControl('desconectado', this.#dispositivo))
    pistas.forEach((pista) => pista.addEventListener('ended', alTerminar))
    return flujo
  }
}
