import { beforeEach, describe, expect, it, vi } from 'vitest'
import Memoria, { PLAZO, VIDAS } from './Memoria'

const GESTOS = ['puno', 'palma', 'indice', 'victoria']
let avisos
let memoria

beforeEach(() => {
  avisos = { alMostrar: vi.fn(), alAcertar: vi.fn(), alFallar: vi.fn(), alCompletar: vi.fn() }
  memoria = new Memoria(GESTOS, avisos)
})

function avanzarHasta(fase) {
  for (let i = 0; i < 2000 && memoria.fase !== fase; i++) memoria.avanzar(16)
  expect(memoria.fase).toBe(fase)
}
function tocar(gesto) {
  memoria.presionar(gesto)
  memoria.soltar(gesto)
}
function completarRonda() {
  avanzarHasta('repetir')
  for (const gesto of [...memoria.secuencia]) tocar(gesto)
  expect(memoria.fase).toBe('bien')
}
const otro = (gesto) => GESTOS.find((g) => g !== gesto)

describe('Memoria', () => {
  it('crece un gesto por ronda y conserva los anteriores', () => {
    let anterior = []
    for (let ronda = 1; ronda <= 12; ronda++) {
      completarRonda()
      expect(memoria.rondas).toBe(ronda)
      expect(memoria.secuencia).toHaveLength(ronda)
      expect(memoria.secuencia.slice(0, -1)).toEqual(anterior)
      anterior = [...memoria.secuencia]
      avanzarHasta('mostrar')
    }
    expect(memoria.vidas).toBe(VIDAS)
  })

  it('no repite un gesto dos veces seguidas', () => {
    for (let i = 0; i < 40; i++) {
      completarRonda()
      avanzarHasta('mostrar')
    }
    memoria.secuencia.forEach((gesto, i, todos) => expect(gesto).not.toBe(todos[i - 1]))
  })

  it('muestra la secuencia completa, en orden, y después la oculta', () => {
    completarRonda()
    avanzarHasta('mostrar')
    completarRonda()
    avanzarHasta('mostrar')
    avisos.alMostrar.mockClear()
    const vistos = []
    while (memoria.fase === 'mostrar') {
      if (memoria.visible && memoria.visible !== vistos.at(-1)) vistos.push(memoria.visible)
      memoria.avanzar(16)
    }
    expect(vistos).toEqual(memoria.secuencia)
    expect(avisos.alMostrar.mock.calls.flat()).toEqual(memoria.secuencia)
    expect(memoria.visible).toBeNull()
  })

  it('un error cuesta una vida y muestra la misma secuencia', () => {
    avanzarHasta('repetir')
    const secuencia = [...memoria.secuencia]
    tocar(otro(secuencia[0]))
    expect(memoria).toMatchObject({ fase: 'mal', vidas: VIDAS - 1 })
    avanzarHasta('repetir')
    expect(memoria.secuencia).toEqual(secuencia)
    expect(memoria.paso).toBe(0)
  })

  it('termina al perder todas las vidas', () => {
    for (let i = 0; i < VIDAS; i++) {
      avanzarHasta('repetir')
      tocar(otro(memoria.secuencia[0]))
    }
    avanzarHasta('fin')
    expect(avisos.alFallar).toHaveBeenCalledTimes(VIDAS)
  })

  it('el plazo es por gesto', () => {
    completarRonda()
    avanzarHasta('repetir')
    memoria.avanzar(PLAZO - 100)
    tocar(memoria.secuencia[0])
    memoria.avanzar(PLAZO - 100)
    expect(memoria.fase).toBe('repetir')
    memoria.avanzar(200)
    expect(memoria.fase).toBe('mal')
  })

  it('no responde mientras muestra', () => {
    GESTOS.forEach(tocar)
    expect(memoria).toMatchObject({ fase: 'mostrar', vidas: VIDAS, paso: 0 })
  })

  it('acepta el gesto que ya se tenía listo, pero no lo cuenta como error', () => {
    memoria.presionar(memoria.secuencia[0])
    avanzarHasta('bien')
    memoria.soltar(memoria.secuencia[0])

    avanzarHasta('mostrar')
    memoria.presionar(otro(memoria.secuencia[0]))
    avanzarHasta('repetir')
    expect(memoria.vidas).toBe(VIDAS)
  })

  it('volver de la pausa con la mano levantada no es un error', () => {
    avanzarHasta('repetir')
    memoria.presionar(otro(memoria.secuencia[0]), true)
    expect(memoria).toMatchObject({ fase: 'repetir', vidas: VIDAS })
    tocar(memoria.secuencia[0])
    expect(memoria.fase).toBe('bien')
  })
})
