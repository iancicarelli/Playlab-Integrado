import { describe, expect, it } from 'vitest'
import ControlGestos from './ControlGestos'
import EstabilizadorGestos from './EstabilizadorGestos'
import { GESTOS, nombreDeGesto } from './gestos'

/** Pasa pares [gesto, ms] y devuelve el gesto vigente tras cada uno. */
const procesar = (cuadros, confirmar) => {
  const estabilizador = new EstabilizadorGestos(confirmar)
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

  it('puede exigir más tiempo, y un parpadeo no lo reinicia', () => {
    const cuadros = [
      ['palma', 0],
      ['palma', 200],
      [null, 250],
      ['palma', 300],
      ['palma', 499],
      ['palma', 500],
    ]
    expect(procesar(cuadros, 500)).toEqual([null, null, null, null, null, 'palma'])
  })

  it('al exigir más tiempo, bajar la mano sí reinicia la cuenta', () => {
    const cuadros = [
      ['palma', 0],
      ['palma', 200],
      [null, 250],
      [null, 350],
      ['palma', 400],
      ['palma', 600],
    ]
    expect(procesar(cuadros, 500).at(-1)).toBeNull()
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
