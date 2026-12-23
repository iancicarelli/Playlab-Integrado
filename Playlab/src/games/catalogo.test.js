import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GAME_IDS, JUEGOS, RUTAS_JUEGOS } from './catalogo'

const juegosSql = readFileSync(
  new URL(
    '../../../backend-playlab/src/main/resources/db/migration/V2__juegos.sql',
    import.meta.url,
  ),
  'utf8',
)

// Filas del tipo: (1, 'Dino Rush', 'dino-rush', 5000)
const idsDelBackend = Object.fromEntries(
  [...juegosSql.matchAll(/\(\s*(\d+)\s*,\s*'[^']*'\s*,\s*'([^']*)'/g)].map(([, id, code]) => [
    code,
    Number(id),
  ]),
)

const sinRepetidos = (valores) => new Set(valores).size === valores.length

describe('catálogo de juegos', () => {
  it('no repite ids ni slugs', () => {
    expect(sinRepetidos(JUEGOS.map((j) => j.id))).toBe(true)
    expect(sinRepetidos(JUEGOS.map((j) => j.slug))).toBe(true)
  })

  it('tiene los mismos juegos e ids que la base de datos', () => {
    expect(GAME_IDS).toEqual(idsDelBackend)
  })

  it.each(JUEGOS)('$slug está completo', (juego) => {
    expect(juego.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(juego.nombre).toBeTruthy()
    expect(juego.descripcion).toBeTruthy()
    expect(juego.controles.length).toBeGreaterThan(0)
    expect(['keyboard', 'voice', 'gesture']).toEqual(expect.arrayContaining(juego.controles))
  })

  it.each(JUEGOS)('$slug tiene elección de control y partida, con carga diferida', ({ slug }) => {
    for (const path of [`/juegos/${slug}`, `/juegos/${slug}/jugar`]) {
      expect(RUTAS_JUEGOS.find((r) => r.path === path)?.component).toBeTypeOf('function')
    }
  })

  it('no repite nombres de ruta', () => {
    expect(sinRepetidos(RUTAS_JUEGOS.map((r) => r.name))).toBe(true)
  })
})
