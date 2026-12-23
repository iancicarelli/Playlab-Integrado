import { describe, expect, it } from 'vitest'
import celdaLibre from './celdaLibre'

describe('celdaLibre', () => {
  it('nunca elige una celda ocupada y alcanza todas las libres', () => {
    const ocupadas = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 1 },
    ]
    const elegidas = [0, 0.4, 0.99].map((azar) => celdaLibre(3, 2, ocupadas, () => azar))

    expect(elegidas).toEqual([
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ])
  })

  it('devuelve null si el tablero está lleno', () => {
    expect(celdaLibre(1, 1, [{ x: 0, y: 0 }])).toBeNull()
  })
})
