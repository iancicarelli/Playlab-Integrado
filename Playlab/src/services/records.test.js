import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from './api'
import { cargarRecords, marcador } from './records'
import { sesion } from './sesion'

const ranking = (...nombres) => ({
  entries: nombres.map((username, i) => ({ username, score: 1000 - i * 10 })),
})

let guardado
beforeEach(() => {
  guardado = {}
  vi.stubGlobal('localStorage', { getItem: (clave) => guardado[clave] ?? null })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sesion.value = null
})

const usar = (respuesta) => vi.spyOn(api, 'ranking').mockResolvedValue(respuesta)
const resumen = (filas) => filas.map(({ puesto, nombre }) => `${puesto} ${nombre}`)

describe('cargarRecords', () => {
  it('destaca la fila propia si está entre los primeros', async () => {
    usar(ranking('ana', 'beto', 'cata'))
    sesion.value = { usuario: 'beto' }
    const filas = await cargarRecords('dino-rush', 3)
    expect(resumen(filas)).toEqual(['1 ana', '2 tú', '3 cata'])
    expect(filas.map(({ propia }) => propia)).toEqual([false, true, false])
  })

  it('la agrega al final, con su puesto, si está más abajo', async () => {
    usar(ranking('ana', 'beto', 'cata', 'dani'))
    sesion.value = { usuario: 'dani' }
    expect(resumen(await cargarRecords('dino-rush', 2))).toEqual(['1 ana', '2 beto', '4 tú'])
  })

  it('sin cuenta muestra la marca de este navegador, sin puesto', async () => {
    usar(ranking('ana', 'beto'))
    guardado['playlab-mejores-marcas'] = JSON.stringify({ 'dino-rush': 36 })
    const filas = await cargarRecords('dino-rush', 5)
    expect(resumen(filas)).toEqual(['1 ana', '2 beto', '– tú'])
    expect(filas.at(-1).puntaje).toBe(36)
  })

  it('no agrega nada si todavía no ha jugado', async () => {
    usar(ranking('ana'))
    expect(resumen(await cargarRecords('dino-rush', 5))).toEqual(['1 ana'])
  })
})

it('marcador completa con ceros', () => {
  expect([0, 360, 123456].map(marcador)).toEqual(['00000', '00360', '123456'])
})
