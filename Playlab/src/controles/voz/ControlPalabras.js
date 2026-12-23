import ControlConDispositivo from '../ControlConDispositivo'
import ErrorDeControl from '../ErrorDeControl'

const ESPERA_REINICIO = 150 // ms
const FALLOS_DE_RED = 3 // seguidos

export const PALABRAS_DIRECCION = {
  arriba: 'arriba',
  abajo: 'abajo',
  izquierda: 'izquierda',
  derecha: 'derecha',
}

/** Empieza, continúa o repite la partida en todos los juegos con palabras. */
export const PALABRA_EMPEZAR = { jugar: 'empezar' }

const CODIGOS_FATALES = {
  'not-allowed': 'denegado',
  'audio-capture': 'sin-dispositivo',
  'service-not-allowed': 'servicio-de-voz',
  'language-not-supported': 'servicio-de-voz',
}

/** Algunos navegadores no reconocen palabras; conviene consultarlo antes de ofrecer este control. */
export const reconocePalabras = () =>
  Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)

/**
 * Convierte palabras en acciones con la Web Speech API. Cada palabra da un inicio y un fin.
 *
 * Según el navegador, el audio se procesa en los servidores de su fabricante (Chrome, por ejemplo).
 */
export default class ControlPalabras extends ControlConDispositivo {
  #palabras
  #expresion

  /** @param {Record<string, string>} palabras - acción de cada palabra */
  constructor(palabras = PALABRAS_DIRECCION) {
    super('microfono')
    palabras = { ...palabras, ...PALABRA_EMPEZAR }
    this.#palabras = palabras
    this.#expresion = new RegExp(`\\b(${Object.keys(palabras).join('|')})\\b`, 'g')
  }

  async abrir(sesion) {
    if (!reconocePalabras()) throw new ErrorDeControl('sin-palabras', 'microfono')

    const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition
    const reconocimiento = new Reconocimiento()
    reconocimiento.lang = 'es-ES'
    reconocimiento.continuous = true
    reconocimiento.interimResults = true // responde antes de que termine la frase

    let reinicio = null
    let fallosDeRed = 0
    let avisadas = [] // palabras ya avisadas de cada resultado

    sesion.alCerrar(() => {
      clearTimeout(reinicio)
      reconocimiento.abort()
    })

    const escuchar = () => {
      try {
        avisadas = []
        reconocimiento.start()
      } catch {
        // Todavía no terminaba de cerrarse la escucha anterior
        reinicio = setTimeout(escuchar, ESPERA_REINICIO)
      }
    }

    reconocimiento.onresult = ({ resultIndex, results }) => {
      if (!sesion.abierta) return
      fallosDeRed = 0
      for (let i = resultIndex; i < results.length; i++) {
        // El texto de un mismo resultado crece mientras se habla: solo se avisan las nuevas
        const dichas = results[i][0].transcript.toLowerCase().match(this.#expresion) ?? []
        const nuevas = dichas.slice(avisadas[i] ?? 0)
        avisadas[i] = Math.max(avisadas[i] ?? 0, dichas.length)
        for (const palabra of nuevas) {
          this.empezar(this.#palabras[palabra], this)
          this.terminar(this.#palabras[palabra], this)
        }
      }
    }

    // El navegador corta la escucha cada cierto tiempo o tras un silencio
    reconocimiento.onend = () => {
      if (sesion.abierta) reinicio = setTimeout(escuchar, ESPERA_REINICIO)
    }

    await new Promise((resolver, rechazar) => {
      sesion.alCerrar(resolver)
      reconocimiento.onstart = resolver
      reconocimiento.onerror = ({ error }) => {
        if (error === 'network') fallosDeRed++
        const codigo =
          CODIGOS_FATALES[error] ?? (fallosDeRed >= FALLOS_DE_RED ? 'servicio-de-voz' : null)
        if (!codigo) return // silencio o corte pasajero: `onend` vuelve a escuchar
        const fallo = new ErrorDeControl(codigo, 'microfono')
        rechazar(fallo) // si todavía estaba iniciando
        this.fallar(sesion, fallo) // si ya escuchaba
      }
      escuchar()
    })
  }
}
