import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { GESTOS } from '@/controles/gestos/gestos'
import { JUEGOS } from '@/games/catalogo'
import { NOMBRES_DE_DIBUJOS } from './dibujos'
import { COLORES } from './maquinas'
import { P } from './paleta'

it('los tokens de la hoja de estilos son los colores de la paleta', () => {
  const css = readFileSync(new URL('../assets/style.css', import.meta.url), 'utf8')
  const tokens = Object.fromEntries(
    [...css.matchAll(/--color-(\w+): (#\w+);/g)].map(([, nombre, valor]) => [nombre, valor]),
  )
  expect(tokens).toEqual(P)
  expect(Object.keys(P)).toHaveLength(32)
})

it('hay un guante por gesto y una máquina por juego', () => {
  expect(NOMBRES_DE_DIBUJOS).toEqual(expect.arrayContaining(Object.keys(GESTOS)))
  expect(Object.keys(COLORES).sort()).toEqual(JUEGOS.map(({ slug }) => slug).sort())
})

it('las instrucciones y los botones usan dibujos que existen', async () => {
  const modulos = import.meta.glob('../games/*/definicion.js')
  const definiciones = await Promise.all(Object.values(modulos).map((cargar) => cargar()))
  expect(definiciones).toHaveLength(JUEGOS.length)
  for (const { default: definicion } of definiciones) {
    for (const { instrucciones, botones = [] } of Object.values(definicion.controles)) {
      for (const { dibujo } of [...instrucciones, ...botones]) {
        expect(NOMBRES_DE_DIBUJOS).toContain(dibujo)
      }
    }
  }
})
