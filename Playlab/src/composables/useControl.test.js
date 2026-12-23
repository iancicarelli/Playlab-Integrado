import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import ControlGestos from '@/controles/gestos/ControlGestos'
import ControlPalabras from '@/controles/voz/ControlPalabras'
import ControlVolumen from '@/controles/voz/ControlVolumen'
import { useControl } from './useControl'

/*
 * Garantiza que la cámara y el micrófono quedan apagados al salir, en cualquier momento del inicio.
 * `effectScope` hace de componente: `salir()` equivale a desmontarlo.
 */

class Pista extends EventTarget {
  readyState = 'live'
  stop() {
    this.readyState = 'ended'
  }
}

let pistas
let permiso // resolver/rechazar de cada petición pendiente
let permisoAutomatico
let recursos // lo demás que debe cerrarse
let reconocedor

const vaciarPromesas = () => vi.advanceTimersByTimeAsync(0)

beforeEach(() => {
  vi.useFakeTimers()
  pistas = []
  recursos = []
  permisoAutomatico = true
  const crearFlujo = () => {
    const pista = new Pista()
    pistas.push(pista)
    return { getTracks: () => [pista] }
  }
  vi.stubGlobal('navigator', {
    mediaDevices: {
      getUserMedia: vi.fn(() => {
        if (permisoAutomatico) return Promise.resolve(crearFlujo())
        return new Promise((resolver, rechazar) => {
          permiso = { aceptar: () => resolver(crearFlujo()), rechazar }
        })
      }),
    },
  })
  vi.stubGlobal('window', {
    SpeechRecognition: class {
      constructor() {
        this.recurso = { abierto: false }
        recursos.push(this.recurso)
      }
      start() {
        this.recurso.abierto = true
        this.onstart()
      }
      abort() {
        this.recurso.abierto = false
      }
    },
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function crearGestos() {
  const recurso = { abierto: true }
  recursos.push(recurso)
  reconocedor = {
    cargar: () =>
      new Promise((resolver, rechazar) => Object.assign(reconocedor, { resolver, rechazar })),
    observar: async (flujo, alResultado, alFallar) => {
      Object.assign(reconocedor, { alResultado, alFallar })
    },
    cerrar: () => (recurso.abierto = false),
  }
  return new ControlGestos({ palma: 'arriba' }, { crearReconocedor: () => reconocedor })
}

let volumen
function crearVolumen() {
  volumen = 0.001
  const recurso = { abierto: true }
  recursos.push(recurso)
  const contexto = {
    state: 'running',
    resume: async () => {},
    close: () => (recurso.abierto = false),
    createAnalyser: () => ({ getFloatTimeDomainData: (muestras) => muestras.fill(volumen) }),
    createMediaStreamSource: () => ({ connect() {} }),
  }
  return new ControlVolumen('accion', { crearContexto: () => contexto })
}

/** Usa un control como lo haría un componente. */
function montar(control) {
  const componente = effectScope()
  const uso = componente.run(() => useControl())
  const estados = []
  uso.usar(control)
  estados.push(uso.estado.value)
  control.alCambiarEstado((estado) => estados.push(estado))
  const avisos = []
  control.alActuar(({ nombre, fase }) => avisos.push(nombre + (fase === 'inicio' ? '+' : '-')))
  return { ...uso, estados, avisos, salir: () => componente.stop() }
}

function esperarTodoApagado() {
  expect(pistas.map((p) => p.readyState)).toEqual(pistas.map(() => 'ended'))
  expect(recursos.map((r) => r.abierto)).toEqual(recursos.map(() => false))
  expect(vi.getTimerCount()).toBe(0)
}

async function listoGestos() {
  const montado = montar(crearGestos())
  await vaciarPromesas()
  reconocedor.resolver()
  await vaciarPromesas()
  expect(montado.estado.value).toBe('listo')
  return montado
}

async function listoVolumen() {
  const montado = montar(crearVolumen())
  await vi.advanceTimersByTimeAsync(2000)
  expect(montado.estado.value).toBe('listo')
  return montado
}

describe('la cámara se apaga al salir', () => {
  it('mientras se juega', async () => {
    const { salir, estados } = await listoGestos()
    expect(estados).toEqual(['permiso', 'cargando', 'listo'])
    expect(pistas[0].readyState).toBe('live')

    salir()
    esperarTodoApagado()
  })

  it('si el permiso se acepta después de salir', async () => {
    permisoAutomatico = false
    const { salir } = montar(crearGestos())
    salir()
    permiso.aceptar()
    await vaciarPromesas()

    expect(pistas).toHaveLength(1)
    esperarTodoApagado()
  })

  it('mientras se descarga el modelo', async () => {
    const { salir, estado } = montar(crearGestos())
    await vaciarPromesas()
    expect(estado.value).toBe('cargando')
    salir()
    reconocedor.resolver()
    await vaciarPromesas()

    expect(estado.value).toBe('detenido')
    esperarTodoApagado()
  })

  it('si falla el modelo, sin haber salido', async () => {
    const { estado, error } = montar(crearGestos())
    await vaciarPromesas()
    reconocedor.rechazar(new Error('sin red'))
    await vaciarPromesas()

    expect(estado.value).toBe('error')
    expect(error.value.message).toBeTruthy()
    esperarTodoApagado()
  })

  it('al cambiar a otro control', async () => {
    const { usar } = await listoGestos()
    const [camara] = pistas
    usar(crearVolumen())

    expect(camara.readyState).toBe('ended')
  })
})

describe('el micrófono se apaga al salir', () => {
  it('con volumen, mientras se juega', async () => {
    const { salir, estados } = await listoVolumen()
    expect(estados).toEqual(['permiso', 'calibrando', 'listo'])

    salir()
    esperarTodoApagado()
  })

  it('con volumen, durante la calibración', async () => {
    const { salir, estado } = montar(crearVolumen())
    await vi.advanceTimersByTimeAsync(500)
    expect(estado.value).toBe('calibrando')

    salir()
    esperarTodoApagado()
  })

  it('con palabras', async () => {
    const { salir, estado } = montar(new ControlPalabras())
    await vaciarPromesas()
    expect(estado.value).toBe('listo')

    salir()
    esperarTodoApagado()
  })
})

describe('permisos y fallos', () => {
  it.each([
    ['NotAllowedError', 'denegado', /permiso para usar la cámara/],
    ['NotFoundError', 'sin-dispositivo', /No se encontró la cámara/],
    ['NotReadableError', 'ocupado', /Otra aplicación está usando la cámara/],
  ])('%s se explica y permite reintentar', async (name, codigo, mensaje) => {
    permisoAutomatico = false
    const { estado, error, reintentar } = montar(crearGestos())
    permiso.rechazar(Object.assign(new Error(), { name }))
    await vaciarPromesas()
    expect(error.value.codigo).toBe(codigo)
    expect(error.value.message).toMatch(mensaje)

    permisoAutomatico = true
    recursos = []
    reintentar()
    await vaciarPromesas()
    reconocedor.resolver()
    await vaciarPromesas()
    expect(estado.value).toBe('listo')
    expect(error.value).toBeNull()
  })

  it('avisa si el navegador no da acceso a la cámara', async () => {
    vi.stubGlobal('navigator', {})
    const { error } = montar(crearGestos())
    await vaciarPromesas()

    expect(error.value.codigo).toBe('no-compatible')
  })

  it('si se desconecta la cámara, termina la acción en curso y apaga todo', async () => {
    const { error, avisos } = await listoGestos()
    for (let i = 0; i < 4; i++) {
      reconocedor.alResultado({ gesto: 'palma', confianza: 0.9, puntos: [] })
      vi.advanceTimersByTime(50)
    }
    expect(avisos).toEqual(['arriba+'])

    pistas[0].dispatchEvent(new Event('ended'))
    expect(error.value.codigo).toBe('desconectado')
    expect(avisos).toEqual(['arriba+', 'arriba-'])
    esperarTodoApagado()
  })
})

describe('volumen', () => {
  it('la acción dura mientras se sostiene la voz', async () => {
    const { avisos } = await listoVolumen()
    volumen = 0.2
    await vi.advanceTimersByTimeAsync(300)
    expect(avisos).toEqual(['accion+'])

    volumen = 0.001
    await vi.advanceTimersByTimeAsync(60)
    expect(avisos).toEqual(['accion+', 'accion-'])
  })
})
