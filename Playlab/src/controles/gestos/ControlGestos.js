import ControlConDispositivo from '../ControlConDispositivo'
import EstabilizadorGestos from './EstabilizadorGestos'
import ReconocedorGestos from './ReconocedorGestos'

const CONFIANZA_MINIMA = 0.5

/**
 * Convierte gestos de la mano en acciones. La acción dura mientras se mantiene el gesto.
 *
 * Todo ocurre en el dispositivo: las imágenes no se envían ni se guardan.
 */
export default class ControlGestos extends ControlConDispositivo {
  #acciones
  #crearReconocedor
  #callbacksDeteccion = new Set()
  #actual = null

  /** Cámara en uso, para la vista previa. */
  flujo = null

  /**
   * @param {Record<string, string>} acciones - acción de cada gesto, p. ej. `{ palma: 'arriba' }`
   */
  constructor(acciones, { crearReconocedor = () => new ReconocedorGestos() } = {}) {
    super('camara')
    this.#acciones = acciones
    this.#crearReconocedor = crearReconocedor
  }

  /**
   * Avisa cada cuadro analizado, para la vista previa.
   * @param {(deteccion: { gesto: string|null, estable: string|null, confianza: number, puntos: object[]|null }) => void} callback
   */
  alDetectar(callback) {
    this.#callbacksDeteccion.add(callback)
    return () => this.#callbacksDeteccion.delete(callback)
  }

  detener() {
    super.detener()
    this.#callbacksDeteccion.clear()
  }

  async abrir(sesion) {
    this.#actual = null
    const reconocedor = this.#crearReconocedor()
    sesion.alCerrar(() => reconocedor.cerrar())
    // El modelo se descarga mientras el jugador responde al permiso
    const carga = reconocedor.cargar()
    carga.catch(() => {}) // si falla, se informa en el await de más abajo

    const flujo = await this.pedirFlujo(sesion, {
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
    })
    if (!sesion.abierta) return
    this.flujo = flujo
    sesion.alCerrar(() => (this.flujo = null))

    this.cambiarEstado('cargando')
    await carga
    if (!sesion.abierta) return

    const estabilizador = new EstabilizadorGestos()
    await reconocedor.observar(
      flujo,
      (resultado) => this.#alResultado(estabilizador, resultado),
      (error) => this.fallar(sesion, error),
    )
  }

  #alResultado(estabilizador, { gesto, confianza, puntos }) {
    const visto = confianza >= CONFIANZA_MINIMA ? gesto : null
    const estable = estabilizador.agregar(visto, performance.now())
    for (const callback of [...this.#callbacksDeteccion]) {
      callback({ gesto: visto, estable, confianza, puntos })
    }
    this.#actuar(this.#acciones[estable] ?? null)
  }

  #actuar(accion) {
    if (accion === this.#actual) return
    const anterior = this.#actual
    this.#actual = accion
    if (anterior) this.terminar(anterior, this)
    if (accion) this.empezar(accion, this)
  }
}
