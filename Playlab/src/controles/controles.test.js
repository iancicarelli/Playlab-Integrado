import { getEventListeners } from 'node:events'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ControlCombinado from './ControlCombinado'
import ControlTactil from './ControlTactil'
import ControlTeclado from './ControlTeclado'

const TIPOS = [
  'keydown',
  'keyup',
  'blur',
  'pointerdown',
  'pointermove',
  'pointerup',
  'pointercancel',
]

let ventana
let elemento

// Se ejecuta en Node: un EventTarget basta para simular la ventana y la página
beforeEach(() => {
  vi.useFakeTimers()
  ventana = new EventTarget()
  elemento = Object.assign(new EventTarget(), { style: { touchAction: 'pan-y' } })
})
afterEach(() => vi.useRealTimers())

function lanzar(destino, tipo, datos = {}) {
  const evento = new Event(tipo, { cancelable: true })
  for (const [clave, value] of Object.entries(datos))
    Object.defineProperty(evento, clave, { value })
  destino.dispatchEvent(evento)
  return evento
}

/** Inicia el control y devuelve lo que avisa, como 'arriba+' (inicio) y 'arriba-' (fin). */
function registrar(control) {
  const avisos = []
  control.alActuar(({ nombre, fase }) => avisos.push(nombre + (fase === 'inicio' ? '+' : '-')))
  control.iniciar()
  return avisos
}

const listeners = () =>
  [ventana, elemento].flatMap((destino) => TIPOS.flatMap((t) => getEventListeners(destino, t)))

const presionar = (code, extra) => lanzar(ventana, 'keydown', { code, ...extra })
const soltar = (code) => lanzar(ventana, 'keyup', { code })

const tocar = (x, y, pointerId = 1, extra) =>
  lanzar(elemento, 'pointerdown', { clientX: x, clientY: y, pointerId, button: 0, ...extra })
const mover = (x, y, pointerId = 1) =>
  lanzar(ventana, 'pointermove', { clientX: x, clientY: y, pointerId })
const levantar = (pointerId = 1) => lanzar(ventana, 'pointerup', { pointerId })

const enElemento = (etiqueta) => ({
  target: { closest: (selector) => (selector.split(', ').includes(etiqueta) ? {} : null) },
})

describe('ControlTeclado', () => {
  it.each([
    ['ArrowUp', 'arriba'],
    ['KeyW', 'arriba'],
    ['ArrowDown', 'abajo'],
    ['KeyS', 'abajo'],
    ['ArrowLeft', 'izquierda'],
    ['KeyA', 'izquierda'],
    ['ArrowRight', 'derecha'],
    ['KeyD', 'derecha'],
    ['Space', 'accion'],
  ])('%s es %s, con inicio y fin, y no desplaza la página', (code, nombre) => {
    const avisos = registrar(new ControlTeclado(ventana))

    expect(presionar(code).defaultPrevented).toBe(true)
    expect(avisos).toEqual([`${nombre}+`])
    soltar(code)
    expect(avisos).toEqual([`${nombre}+`, `${nombre}-`])
  })

  it('avisa una sola vez si se mantiene la tecla, y sigue sin desplazar la página', () => {
    const avisos = registrar(new ControlTeclado(ventana))
    presionar('Space')

    expect(presionar('Space', { repeat: true }).defaultPrevented).toBe(true)
    expect(avisos).toEqual(['accion+'])
  })

  it('con dos teclas de la misma acción, termina al soltar la última', () => {
    const avisos = registrar(new ControlTeclado(ventana))
    presionar('ArrowUp')
    presionar('KeyW')
    soltar('ArrowUp')
    expect(avisos).toEqual(['arriba+'])

    soltar('KeyW')
    expect(avisos).toEqual(['arriba+', 'arriba-'])
  })

  it('informa las acciones en curso', () => {
    const control = new ControlTeclado(ventana)
    registrar(control)
    presionar('ArrowUp')
    expect(control.enCurso).toEqual(['arriba'])

    soltar('ArrowUp')
    expect(control.enCurso).toEqual([])
  })

  it('termina la acción si la ventana pierde el foco', () => {
    const avisos = registrar(new ControlTeclado(ventana))
    presionar('Space')
    lanzar(ventana, 'blur')

    expect(avisos).toEqual(['accion+', 'accion-'])
  })

  it('ignora otras teclas y los atajos del navegador', () => {
    const avisos = registrar(new ControlTeclado(ventana))

    expect(presionar('Enter').defaultPrevented).toBe(false)
    expect(presionar('KeyS', { ctrlKey: true }).defaultPrevented).toBe(false)
    expect(presionar('ArrowLeft', { altKey: true }).defaultPrevented).toBe(false)
    expect(avisos).toEqual([])
  })

  it('admite otras teclas en lugar de las habituales', () => {
    const avisos = registrar(new ControlTeclado(ventana, { Digit1: 'puno' }))
    presionar('Digit1')
    soltar('Digit1')
    presionar('ArrowUp')
    expect(avisos).toEqual(['puno+', 'puno-'])
  })

  it('no interfiere con los campos de texto ni con el botón enfocado', () => {
    const avisos = registrar(new ControlTeclado(ventana))
    // `target` es de solo lectura en Event: se redefine en cada evento
    expect(presionar('KeyW', enElemento('input')).defaultPrevented).toBe(false)
    expect(presionar('Space', enElemento('button')).defaultPrevented).toBe(false)
    expect(avisos).toEqual([])

    presionar('ArrowUp', enElemento('button'))
    expect(avisos).toEqual(['arriba+'])
  })
})

describe('ControlTactil', () => {
  it.each([
    [0, -40, 'arriba'],
    [0, 40, 'abajo'],
    [-40, 10, 'izquierda'],
    [40, -10, 'derecha'],
  ])('deslizar (%i, %i) es %s, sin esperar a levantar el dedo', (dx, dy, nombre) => {
    const avisos = registrar(new ControlTactil(elemento, ventana))
    tocar(100, 100)
    mover(100 + dx, 100 + dy)
    expect(avisos).toEqual([`${nombre}+`])

    levantar()
    expect(avisos).toEqual([`${nombre}+`, `${nombre}-`])
  })

  it('permite cambiar de dirección en el mismo trazo', () => {
    const avisos = registrar(new ControlTactil(elemento, ventana))
    tocar(100, 100)
    mover(100, 70)
    mover(100, 40)
    mover(130, 40)
    levantar()

    expect(avisos).toEqual(['arriba+', 'arriba-', 'derecha+', 'derecha-'])
  })

  it('un toque breve es accion, aunque el dedo tiemble', () => {
    const avisos = registrar(new ControlTactil(elemento, ventana))
    tocar(100, 100)
    mover(105, 96)
    expect(avisos).toEqual([])
    levantar()
    expect(avisos).toEqual(['accion+', 'accion-'])

    vi.runAllTimers()
    expect(avisos).toHaveLength(2)
  })

  it('mantener el dedo sostiene accion hasta soltarlo', () => {
    const avisos = registrar(new ControlTactil(elemento, ventana))
    tocar(100, 100)
    vi.advanceTimersByTime(250)
    expect(avisos).toEqual(['accion+'])

    vi.advanceTimersByTime(1000)
    expect(avisos).toEqual(['accion+'])
    levantar()
    expect(avisos).toEqual(['accion+', 'accion-'])
  })

  it('un dedo que estaba apoyado también puede deslizar', () => {
    const avisos = registrar(new ControlTactil(elemento, ventana))
    tocar(100, 100)
    vi.advanceTimersByTime(250)
    mover(100, 60)
    levantar()

    expect(avisos).toEqual(['accion+', 'accion-', 'arriba+', 'arriba-'])
  })

  it('un gesto cancelado por el navegador no cuenta como toque', () => {
    const avisos = registrar(new ControlTactil(elemento, ventana))
    tocar(100, 100)
    lanzar(ventana, 'pointercancel', { pointerId: 1 })
    vi.runAllTimers()

    expect(avisos).toEqual([])
  })

  it('sigue cada dedo por separado', () => {
    const avisos = registrar(new ControlTactil(elemento, ventana))
    tocar(100, 100, 1)
    mover(100, 60, 1)
    tocar(300, 100, 2)
    mover(340, 100, 2)
    levantar(1)
    levantar(2)

    expect(avisos).toEqual(['arriba+', 'derecha+', 'arriba-', 'derecha-'])
  })

  it('ignora los toques en botones y enlaces', () => {
    const avisos = registrar(new ControlTactil(elemento, ventana))
    tocar(10, 10, 1, enElemento('button'))
    levantar()

    expect(avisos).toEqual([])
  })

  it('bloquea el desplazamiento solo mientras está activo', () => {
    const control = new ControlTactil(elemento, ventana)
    control.iniciar()
    control.iniciar()
    expect(elemento.style.touchAction).toBe('none')

    control.detener()
    expect(elemento.style.touchAction).toBe('pan-y')
  })
})

describe('ControlTactil sin deslizar', () => {
  const crear = () => new ControlTactil(elemento, ventana, { desliza: false })

  it('actúa al apoyar el dedo y dura hasta levantarlo, aunque se mueva', () => {
    const avisos = registrar(crear())
    tocar(100, 100)
    expect(avisos).toEqual(['accion+'])
    mover(200, 100)
    vi.advanceTimersByTime(1000)
    expect(avisos).toEqual(['accion+'])
    levantar()
    expect(avisos).toEqual(['accion+', 'accion-'])
  })

  it('también ignora los botones de la página', () => {
    const avisos = registrar(crear())
    tocar(100, 100, 1, enElemento('button'))
    expect(avisos).toEqual([])
  })
})

describe('dos controles táctiles a la vez', () => {
  it.each([
    ['primero el más antiguo', [0, 1]],
    ['primero el más nuevo', [1, 0]],
  ])('el desplazamiento vuelve al detener ambos: %s', (_, orden) => {
    const controles = [new ControlTactil(elemento, ventana), new ControlTactil(elemento, ventana)]
    controles.forEach((c) => c.iniciar())
    controles[orden[0]].detener()
    expect(elemento.style.touchAction).toBe('none')

    controles[orden[1]].detener()
    expect(elemento.style.touchAction).toBe('pan-y')
  })
})

describe('ControlCombinado', () => {
  const crear = () =>
    new ControlCombinado([new ControlTeclado(ventana), new ControlTactil(elemento, ventana)])

  it('recibe teclado y táctil a la vez', () => {
    const avisos = registrar(crear())
    presionar('ArrowUp')
    soltar('ArrowUp')
    tocar(100, 100)
    mover(140, 100)
    levantar()

    expect(avisos).toEqual(['arriba+', 'arriba-', 'derecha+', 'derecha-'])
  })

  it('no corta la acción si otro control todavía la mantiene', () => {
    const avisos = registrar(crear())
    presionar('Space')
    tocar(100, 100)
    levantar()
    expect(avisos).toEqual(['accion+'])

    soltar('Space')
    expect(avisos).toEqual(['accion+', 'accion-'])
  })
})

describe.each([
  ['ControlTeclado', () => new ControlTeclado(ventana)],
  ['ControlTactil', () => new ControlTactil(elemento, ventana)],
  [
    'ControlCombinado',
    () => new ControlCombinado([new ControlTeclado(ventana), new ControlTactil(elemento, ventana)]),
  ],
])('detener() en %s', (_, crear) => {
  it('quita todos los listeners y no avisa nada más', () => {
    const control = crear()
    const avisos = registrar(control)
    expect(listeners().length).toBeGreaterThan(0)

    control.detener()
    expect(listeners()).toEqual([])

    presionar('ArrowUp')
    tocar(100, 100)
    mover(140, 100)
    levantar()
    vi.runAllTimers()
    expect(avisos).toEqual([])
  })

  it('se puede llamar dos veces, y también sin haber iniciado', () => {
    const control = crear()
    expect(() => control.detener()).not.toThrow()
    registrar(control)
    control.detener()
    expect(() => control.detener()).not.toThrow()
    expect(listeners()).toEqual([])
  })

  it('termina lo que estaba en curso', () => {
    const control = crear()
    const avisos = registrar(control)
    presionar('Space')
    tocar(100, 100)
    vi.advanceTimersByTime(250)
    control.detener()

    expect(avisos).toEqual(['accion+', 'accion-'])
  })

  it('se puede detener desde el propio aviso', () => {
    const control = crear()
    const avisos = []
    control.alActuar(({ fase }) => {
      avisos.push(fase)
      if (fase === 'inicio') control.detener()
    })
    control.iniciar()
    presionar('Space')
    tocar(100, 100)
    levantar()

    expect(avisos).toEqual(['inicio', 'fin'])
    expect(listeners()).toEqual([])
  })
})
