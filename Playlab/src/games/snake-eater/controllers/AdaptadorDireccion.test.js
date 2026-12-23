import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdaptadorDireccion from './AdaptadorDireccion'

let controlador
let direccion

beforeEach(() => {
  vi.useFakeTimers()
  direccion = null
  controlador = { init: vi.fn(), destroy: vi.fn(), getDirection: () => direccion }
})
afterEach(() => vi.useRealTimers())

function iniciar() {
  const inicios = []
  const adaptador = new AdaptadorDireccion(controlador)
  adaptador.alActuar(({ nombre, fase }) => fase === 'inicio' && inicios.push(nombre))
  adaptador.iniciar()
  return { adaptador, inicios }
}

describe('AdaptadorDireccion', () => {
  it('no avisa nada hasta que hay una dirección', () => {
    const { inicios } = iniciar()
    vi.advanceTimersByTime(500)

    expect(controlador.init).toHaveBeenCalledOnce()
    expect(inicios).toEqual([])
  })

  it('omite los gestos intermedios y repite el vigente', () => {
    const { inicios } = iniciar()
    for (const gesto of ['right', 'left', 'up']) direccion = gesto
    vi.advanceTimersByTime(150)

    expect(inicios).toEqual(['arriba', 'arriba'])
  })

  it('detener() apaga el controlador una sola vez y no avisa nada más', () => {
    const { adaptador, inicios } = iniciar()
    direccion = 'up'
    adaptador.detener()
    adaptador.detener()
    vi.advanceTimersByTime(500)

    expect(controlador.destroy).toHaveBeenCalledOnce()
    expect(inicios).toEqual([])
  })
})
