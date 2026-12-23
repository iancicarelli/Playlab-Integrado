import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ControlPalabras from './ControlPalabras'
import DetectorVolumen from './DetectorVolumen'

describe('DetectorVolumen', () => {
  const alimentar = (detector, decibelios, desde, ms) => {
    for (let t = desde; t < desde + ms; t += 30) detector.agregar(decibelios, t)
    return desde + ms
  }

  it('no actúa mientras calibra', () => {
    const detector = new DetectorVolumen()
    alimentar(detector, -10, 0, 1000)

    expect(detector.calibrado).toBe(false)
    expect(detector.activo).toBe(false)
  })

  it.each([
    ['silencioso', -58, -40],
    ['ruidoso', -35, -18],
  ])('se ajusta a un lugar %s', (_, ambiente, voz) => {
    const detector = new DetectorVolumen()
    let t = alimentar(detector, ambiente, 0, 2000)
    expect(detector.activo).toBe(false)

    t = alimentar(detector, voz, t, 300)
    expect(detector.activo).toBe(true)

    alimentar(detector, ambiente, t, 60)
    expect(detector.activo).toBe(false)
  })

  it('un golpe durante la calibración no sube el umbral', () => {
    const detector = new DetectorVolumen()
    let t = alimentar(detector, -50, 0, 600)
    t = alimentar(detector, -5, t, 150)
    alimentar(detector, -50, t, 1000)

    expect(detector.umbral).toBeCloseTo(-38, 0)
  })

  it('no corta la voz por bajar un poco el volumen', () => {
    const detector = new DetectorVolumen()
    const t = alimentar(detector, -50, 0, 2000)
    detector.agregar(-37, t)
    detector.agregar(-41, t + 30)
    expect(detector.activo).toBe(true)

    detector.agregar(-45, t + 60)
    expect(detector.activo).toBe(false)
  })

  it('se recupera si se habló durante toda la calibración', () => {
    const detector = new DetectorVolumen()
    const t = alimentar(detector, -20, 0, 2000)
    alimentar(detector, -50, t, 5000)

    expect(detector.umbral).toBeLessThan(-30)
  })
})

describe('ControlPalabras', () => {
  let reconocimiento

  beforeEach(() => {
    vi.useFakeTimers()
    class SpeechRecognition {
      start = vi.fn(() => this.onstart())
      abort = vi.fn()
      constructor() {
        reconocimiento = this
      }
    }
    vi.stubGlobal('window', { SpeechRecognition })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  async function iniciar() {
    const control = new ControlPalabras()
    const avisos = []
    control.alActuar(({ nombre, fase }) => avisos.push(nombre + (fase === 'inicio' ? '+' : '-')))
    await control.iniciar()
    return { control, avisos }
  }
  const decir = (transcript, indice = 0) => {
    const results = []
    results[indice] = [{ transcript }]
    reconocimiento.onresult({ resultIndex: indice, results })
  }

  it('avisa cada palabra una vez, aunque el texto parcial se repita', async () => {
    const { control, avisos } = await iniciar()
    expect(control.estado).toBe('listo')
    decir('Arriba')
    decir('arriba')
    decir('arriba izquierda')

    expect(avisos).toEqual(['arriba+', 'arriba-', 'izquierda+', 'izquierda-'])
  })

  it('acepta la misma palabra en otra frase e ignora el resto', async () => {
    const { avisos } = await iniciar()
    decir('ve abajo por favor', 0)
    decir('hola', 1)
    decir('abajo', 2)

    expect(avisos).toEqual(['abajo+', 'abajo-', 'abajo+', 'abajo-'])
  })

  it('vuelve a escuchar cuando el navegador corta', async () => {
    const { control } = await iniciar()
    reconocimiento.onend()
    vi.runAllTimers()
    expect(reconocimiento.start).toHaveBeenCalledTimes(2)

    control.detener()
    reconocimiento.onend()
    vi.runAllTimers()
    expect(reconocimiento.start).toHaveBeenCalledTimes(2)
  })

  it('avisa si el navegador no reconoce palabras', async () => {
    vi.stubGlobal('window', {})
    const { control } = await iniciar()

    expect(control.estado).toBe('error')
    expect(control.error.codigo).toBe('sin-palabras')
    expect(control.error.message).toMatch(/no reconoce palabras/)
  })

  it('deja de insistir si se niega el permiso', async () => {
    const { control } = await iniciar()
    reconocimiento.onerror({ error: 'not-allowed' })
    reconocimiento.onend()
    vi.runAllTimers()

    expect(control.error.codigo).toBe('denegado')
    expect(reconocimiento.start).toHaveBeenCalledOnce()
  })

  it('tolera cortes de red pasajeros, pero no seguidos', async () => {
    const { control } = await iniciar()
    reconocimiento.onerror({ error: 'network' })
    reconocimiento.onerror({ error: 'network' })
    decir('arriba')
    reconocimiento.onerror({ error: 'network' })
    reconocimiento.onerror({ error: 'network' })
    expect(control.estado).toBe('listo')

    reconocimiento.onerror({ error: 'network' })
    expect(control.error.codigo).toBe('servicio-de-voz')
  })
})
