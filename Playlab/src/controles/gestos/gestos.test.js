import { describe, expect, it } from 'vitest'
import ControlGestos from './ControlGestos'
import EstabilizadorGestos from './EstabilizadorGestos'
import { GESTOS, nombreDeGesto } from './gestos'

/** Pasa pares [gesto, ms] y devuelve el gesto vigente tras cada uno. */
const procesar = (cuadros) => {
  const estabilizador = new EstabilizadorGestos()
  return cuadros.map(([gesto, ms]) => estabilizador.agregar(gesto, ms))
}

describe('EstabilizadorGestos', () => {
  it('confirma un gesto cuando se mantiene', () => {
    expect(
      procesar([
        ['palma', 0],
        ['palma', 50],
        ['palma', 100],
      ]),
    ).toEqual([null, null, 'palma'])
  })

  it('ignora las formas intermedias al pasar de un gesto a otro', () => {
    const vigentes = procesar([
      ['puno', 0],
      ['puno', 100],
      ['indice', 140],
      ['victoria', 180],
      ['palma', 220],
      ['palma', 320],
    ])

    expect(vigentes).toEqual([null, 'puno', 'puno', 'puno', 'puno', 'palma'])
  })

  it('tolera que un cuadro suelto falle', () => {
    expect(
      procesar([
        ['palma', 0],
        ['palma', 100],
        [null, 140],
        ['palma', 180],
        [null, 400],
      ]).slice(1),
    ).toEqual(['palma', 'palma', 'palma', 'palma'])
  })

  it('termina cuando la mano desaparece', () => {
    expect(
      procesar([
        ['palma', 0],
        ['palma', 100],
        [null, 200],
        [null, 350],
      ]),
    ).toEqual([null, 'palma', 'palma', null])
  })
})

describe('gestos', () => {
  it('traduce los nombres del modelo', () => {
    for (const [nombre, { modelo }] of Object.entries(GESTOS)) {
      expect(nombreDeGesto(modelo)).toBe(nombre)
    }
    expect(nombreDeGesto('None')).toBeNull()
    expect(nombreDeGesto(null)).toBeNull()
  })
})

describe('ControlGestos sin iniciar', () => {
  it('se puede detener', () => {
    const control = new ControlGestos({})
    expect(() => {
      control.detener()
      control.detener()
    }).not.toThrow()
  })
})
