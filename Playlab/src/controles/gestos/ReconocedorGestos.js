import ErrorDeControl from '../ErrorDeControl'
import { nombreDeGesto } from './gestos'

const INTERVALO = 40 // ms entre cuadros: 25 por segundo bastan y cuidan la batería

/** Pasa los cuadros de la cámara al worker, de a uno, y entrega lo que reconoce. */
export default class ReconocedorGestos {
  #worker = null
  #video = null
  #temporizador = null
  #enviadoEn = 0
  #esperas = {}
  #alResultado = null
  #alFallar = null
  #alAvanzar = null

  /**
   * Descarga y prepara el modelo.
   * @param {(fraccion: number) => void} [alAvanzar] - de 0 a 1
   */
  cargar(alAvanzar) {
    this.#alAvanzar = alAvanzar
    this.#worker = new Worker(new URL('./trabajadorGestos.js', import.meta.url), { type: 'module' })
    this.#worker.onmessage = ({ data }) => this.#alRecibir(data)
    this.#worker.onerror = (evento) => this.#fallar(evento.message)
    return new Promise((resolver, rechazar) => {
      this.#esperas = { resolver, rechazar }
      this.#worker.postMessage({ tipo: 'cargar' })
    })
  }

  /**
   * Empieza a reconocer. Termina de iniciar con el primer resultado, que es el más lento.
   * @param {MediaStream} flujo
   * @param {(resultado: { gesto: string|null, confianza: number, puntos: object[]|null }) => void} alResultado
   * @param {(error: Error) => void} alFallar - fallos posteriores al inicio
   */
  async observar(flujo, alResultado, alFallar) {
    const video = document.createElement('video')
    this.#video = video
    video.muted = true
    video.playsInline = true
    video.srcObject = flujo
    await video.play()
    if (this.#video !== video) return // se cerró mientras tanto

    await new Promise((resolver, rechazar) => {
      this.#esperas = { resolver, rechazar }
      this.#alResultado = alResultado
      this.#alFallar = alFallar
      this.#enviarCuadro()
    })
  }

  cerrar() {
    clearTimeout(this.#temporizador)
    this.#worker?.terminate()
    this.#worker = null
    if (this.#video) {
      this.#video.pause()
      this.#video.srcObject = null
      this.#video = null
    }
    this.#alResultado = null
    this.#alFallar = null
    this.#alAvanzar = null
    this.#esperas.resolver?.()
    this.#esperas = {}
  }

  async #enviarCuadro() {
    const inicio = performance.now()
    try {
      const imagen = await createImageBitmap(this.#video)
      if (!this.#worker) return imagen.close()
      this.#worker.postMessage({ tipo: 'cuadro', imagen, tiempo: inicio }, [imagen])
      this.#enviadoEn = inicio
    } catch {
      // La cámara puede tardar en entregar un cuadro o pausarse: se intenta con el siguiente
      if (this.#worker) this.#temporizador = setTimeout(() => this.#enviarCuadro(), INTERVALO)
    }
  }

  #alRecibir(datos) {
    if (datos.tipo === 'error') return this.#fallar(datos.mensaje)

    if (datos.tipo === 'progreso') return this.#alAvanzar?.(datos.fraccion)

    this.#esperas.resolver?.()
    this.#esperas = {}
    if (datos.tipo !== 'resultado') return

    const { gesto, confianza, puntos } = datos
    this.#alResultado?.({ gesto: nombreDeGesto(gesto), confianza, puntos })
    if (!this.#worker) return // el aviso pudo cerrar el control
    const espera = Math.max(0, INTERVALO - (performance.now() - this.#enviadoEn))
    this.#temporizador = setTimeout(() => this.#enviarCuadro(), espera)
  }

  #fallar(mensaje) {
    const error = new ErrorDeControl('carga', 'camara', new Error(mensaje))
    if (this.#esperas.rechazar) this.#esperas.rechazar(error)
    else this.#alFallar?.(error)
    this.#esperas = {}
  }
}
