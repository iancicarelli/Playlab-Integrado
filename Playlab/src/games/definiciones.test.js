import { describe, expect, it } from 'vitest'
import { JUEGOS } from './catalogo'

// Juegos que ya usan la pantalla común
const definiciones = Object.values(
  import.meta.glob('./*/definicion.js', { eager: true, import: 'default' }),
)

describe.each(definiciones)('definición de $slug', (definicion) => {
  const juego = JUEGOS.find(({ slug }) => slug === definicion.slug)

  it('existe en el catálogo y ofrece los mismos controles', () => {
    expect(Object.keys(definicion.controles).sort()).toEqual([...juego.controles].sort())
  })

  it('explica cada control', () => {
    for (const { crear, resumen, instrucciones } of Object.values(definicion.controles)) {
      expect(crear).toBeTypeOf('function')
      expect(resumen).toBeTruthy()
      expect(instrucciones.length).toBeGreaterThan(0)
    }
  })
})
