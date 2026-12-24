import { dibujo } from './dibujos'
import { ampliar, sprite } from './pincel'

/*
 * Simon Gesture: consola con cuatro paneles de color y el guante al centro. Todo a 384×256.
 */
const ANCHO = 384
const ALTO = 256
const CENTRO = { x: 192, y: 122, radio: 80 }

// Arriba a la izquierda, arriba a la derecha, abajo a la izquierda y abajo a la derecha
const PANELES = [
  { x: 6, y: 28, apagado: 'rojo0', borde: 'rojo1', encendido: 'rojo2', luz: 'rosa2' },
  { x: 194, y: 28, apagado: 'verde0', borde: 'verde1', encendido: 'verde2', luz: 'verde3' },
  { x: 6, y: 124, apagado: 'azul0', borde: 'azul1', encendido: 'azul2', luz: 'cian' },
  { x: 194, y: 124, apagado: 'cafe1', borde: 'cafe2', encendido: 'ambar', luz: 'amarillo' },
]

function consola() {
  return sprite(
    ANCHO,
    ALTO,
    (p) => {
      p.r(0, 0, ANCHO, ALTO, 'noche1')
      p.r(0, 0, ANCHO, 2, 'noche3')
      p.r(0, 24, ANCHO, 1, 'noche0')
      p.r(0, 220, ANCHO, 1, 'noche0')
      p.r(0, 221, ANCHO, 1, 'noche3')
      p.r(4, 26, 376, 192, 'noche0')
      for (const x of [6, 374]) p.o(x, 246, 4, 4, 'gris1') // tornillos
    },
    null,
  )
}

/** Panel de 184×90. */
function panel(i, encendido) {
  const { apagado, borde, encendido: vivo, luz } = PANELES[i]
  return sprite(
    184,
    92,
    (p) => {
      p.o(0, 0, 184, 92, encendido ? luz : borde, 4)
      p.o(3, 3, 178, 86, encendido ? vivo : apagado, 3)
      // Rejilla de la lámpara
      for (let y = 9; y < 84; y += 6) {
        for (let x = 9 + (y % 12 === 9 ? 0 : 3); x < 176; x += 6) {
          p.r(x, y, 2, 1, encendido ? luz : borde)
        }
      }
    },
    null,
  )
}

/** Disco central: el guante y el anillo de luces del tiempo. */
function disco(error) {
  const lado = CENTRO.radio * 2 + 3
  return sprite(
    lado,
    lado,
    (p) => {
      const c = CENTRO.radio + 1
      p.c(c, c, CENTRO.radio, 'noche0')
      p.c(c, c, CENTRO.radio - 2, 'noche3')
      p.c(c, c, CENTRO.radio - 3, 'noche2')
      p.c(c, c, CENTRO.radio - 18, 'noche0')
      p.c(c, c, CENTRO.radio - 20, error ? 'rojo0' : 'noche1')
    },
    null,
  )
}

const guante = (gesto) => ampliar(dibujo(gesto))

export const ARTE_SIMON = { CENTRO, PANELES, consola, panel, disco, guante }
