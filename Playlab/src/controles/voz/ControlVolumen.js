import ControlConDispositivo from '../ControlConDispositivo'
import DetectorVolumen from './DetectorVolumen'

const INTERVALO = 30 // ms

/**
 * Convierte el volumen de la voz en una acción que dura mientras se sostiene el sonido.
 * Al iniciar mide el ruido del lugar (estado 'calibrando'): conviene pedir silencio.
 *
 * El sonido se analiza en el dispositivo: no se graba ni se envía.
 */
export default class ControlVolumen extends ControlConDispositivo {
  #accion
  #crearContexto
  #callbacksMedicion = new Set()

  constructor(accion = 'accion', { crearContexto = () => new AudioContext() } = {}) {
    super('microfono')
    this.#accion = accion
    this.#crearContexto = crearContexto
  }

  /**
   * Avisa cada medición, para dibujar un medidor. Los valores van en decibelios (≤ 0).
   * @param {(medicion: { nivel: number, umbral: number|null, activo: boolean }) => void} callback
   */
  alMedir(callback) {
    this.#callbacksMedicion.add(callback)
    return () => this.#callbacksMedicion.delete(callback)
  }

  detener() {
    super.detener()
    this.#callbacksMedicion.clear()
  }

  async abrir(sesion) {
    const flujo = await this.pedirFlujo(sesion, {
      audio: {
        echoCancellation: true, // descuenta la música del propio juego
        noiseSuppression: false, // confunde un «aaah» sostenido con ruido
        autoGainControl: false, // cambiaría el volumen que se quiere medir
      },
    })
    if (!sesion.abierta) return

    const contexto = this.#crearContexto()
    sesion.alCerrar(() => contexto.close())
    const analizador = contexto.createAnalyser()
    analizador.fftSize = 1024
    contexto.createMediaStreamSource(flujo).connect(analizador)
    // Si la página se abrió directo, el audio espera a la primera interacción. Mientras tanto no se
    // mide, así que no hace falta esperar aquí.
    contexto.resume().catch(() => {})

    this.cambiarEstado('calibrando')
    const detector = new DetectorVolumen()
    const muestras = new Float32Array(analizador.fftSize)

    await new Promise((resolver) => {
      sesion.alCerrar(resolver)
      const temporizador = setInterval(() => {
        if (contexto.state !== 'running') return
        analizador.getFloatTimeDomainData(muestras)
        const nivel = decibelios(muestras)
        detector.agregar(nivel, performance.now())
        if (detector.calibrado) resolver()
        this.#avisar({ nivel, umbral: detector.umbral, activo: detector.activo })
        if (detector.activo) this.empezar(this.#accion, this)
        else this.terminar(this.#accion, this)
      }, INTERVALO)
      sesion.alCerrar(() => clearInterval(temporizador))
    })
  }

  #avisar(medicion) {
    for (const callback of [...this.#callbacksMedicion]) callback(medicion)
  }
}

function decibelios(muestras) {
  let suma = 0
  for (const muestra of muestras) suma += muestra * muestra
  return 20 * Math.log10(Math.sqrt(suma / muestras.length) || 1e-5)
}
