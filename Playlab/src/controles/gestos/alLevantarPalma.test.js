import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import alLevantarPalma from './alLevantarPalma'

let callback
let detectar

beforeEach(() => {
  vi.useFakeTimers()
  callback = vi.fn()
  alLevantarPalma({ alDetectar: (escucha) => (detectar = escucha) }, callback)
})
afterEach(() => vi.useRealTimers())

function mostrar(estable, ms) {
  for (let t = 0; t <= ms; t += 50) {
    detectar({ estable })
    vi.advanceTimersByTime(50)
  }
}

describe('alLevantarPalma', () => {
  it('avisa una vez al mantener la palma', () => {
    mostrar(null, 100)
    mostrar('palma', 400)
    expect(callback).not.toHaveBeenCalled()

    mostrar('palma', 2000)
    expect(callback).toHaveBeenCalledOnce()
  })

  it('no cuenta una palma que ya estaba levantada', () => {
    mostrar('palma', 3000)
    expect(callback).not.toHaveBeenCalled()

    mostrar('puno', 100)
    mostrar('palma', 1000)
    expect(callback).toHaveBeenCalledOnce()
  })

  it('no suma palmas interrumpidas', () => {
    for (let i = 0; i < 5; i++) {
      mostrar(null, 50)
      mostrar('palma', 400)
    }
    expect(callback).not.toHaveBeenCalled()
  })
})
