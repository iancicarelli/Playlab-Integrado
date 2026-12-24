import { P } from './paleta'
import { azar, sprite } from './pincel'

/*
 * Snake Eater: huerto de noche. Cada celda mide 16×16.
 */
const ANCHO = 384
const ALTO = 256
const CELDA = 16

function tablero() {
  return sprite(
    ANCHO,
    ALTO,
    (p) => {
      const a = azar(11)
      p.r(0, 0, ANCHO, ALTO, 'verde0')
      for (let y = 0; y < ALTO; y += CELDA) {
        for (let x = 0; x < ANCHO; x += CELDA) {
          // Damero suave: una celda lisa y otra con trama
          if ((x + y) % (CELDA * 2)) {
            for (let i = 0; i < CELDA; i += 2) {
              for (let j = (i / 2) % 2; j < CELDA; j += 4) p.r(x + j, y + i, 1, 1, 'verde1')
            }
          }
          const suerte = a()
          const [dx, dy] = [3 + Math.floor(a() * 8), 4 + Math.floor(a() * 7)]
          if (suerte < 0.16) {
            // mata de pasto
            p.r(x + dx, y + dy, 1, 3, 'verde1')
            p.r(x + dx + 2, y + dy - 1, 1, 4, 'verde1')
            p.r(x + dx + 4, y + dy, 1, 3, 'verde1')
          } else if (suerte < 0.2) {
            // flor
            p.r(x + dx, y + dy + 1, 3, 1, 'lavanda')
            p.r(x + dx + 1, y + dy, 1, 3, 'lavanda')
            p.r(x + dx + 1, y + dy + 1, 1, 1, 'amarillo')
          }
        }
      }
      // Cerco: tocar el borde termina la partida
      p.r(0, 0, ANCHO, 2, 'cafe1')
      p.r(0, ALTO - 2, ANCHO, 2, 'cafe1')
      p.r(0, 0, 2, ALTO, 'cafe1')
      p.r(ANCHO - 2, 0, 2, ALTO, 'cafe1')
      for (let x = 0; x < ANCHO; x += CELDA) {
        p.r(x + 6, 0, 4, 2, 'cafe2')
        p.r(x + 6, ALTO - 2, 4, 2, 'cafe2')
      }
      for (let y = 0; y < ALTO; y += CELDA) {
        p.r(0, y + 6, 2, 4, 'cafe2')
        p.r(ANCHO - 2, y + 6, 2, 4, 'cafe2')
      }
    },
    null,
  )
}

/** Rectángulo pensado hacia la derecha, llevado a cualquier dirección de la celda. */
function hacia(direccion, x, y, ancho, alto) {
  if (direccion === 'left') return [CELDA - x - ancho, y, ancho, alto]
  if (direccion === 'down') return [y, x, alto, ancho]
  if (direccion === 'up') return [y, CELDA - x - ancho, alto, ancho]
  return [x, y, ancho, alto]
}
const OPUESTA = { up: 'down', down: 'up', left: 'right', right: 'left' }

/** Luz arriba y a la izquierda, sombra abajo y a la derecha, según el borde de la figura. */
function iluminar(g) {
  const { data } = g.getImageData(0, 0, CELDA, CELDA)
  const lleno = (x, y) =>
    x < 0 || y < 0 || x >= CELDA || y >= CELDA || data[(y * CELDA + x) * 4 + 3] > 0
  for (let y = 0; y < CELDA; y++) {
    for (let x = 0; x < CELDA; x++) {
      if (!lleno(x, y)) continue
      if (!lleno(x, y - 1) || !lleno(x - 1, y)) g.fillStyle = P.cian
      else if (!lleno(x, y + 1) || !lleno(x + 1, y)) g.fillStyle = P.azul1
      else continue
      g.fillRect(x, y, 1, 1)
    }
  }
}

/** Tramo recto o curva: une los dos lados de la celda que se indiquen. */
function cuerpo(desde, hasta, manchado) {
  return sprite(CELDA, CELDA, (p, g) => {
    p.o(3, 3, 10, 10, 'azul2', 2)
    for (const lado of [desde, hasta]) p.r(...hacia(lado, 8, 3, 8, 10), 'azul2')
    iluminar(g)
    if (manchado) p.o(6, 6, 4, 4, 'azul1')
  })
}

/** Se afina hacia el extremo; `lado` es donde sigue el cuerpo. */
function cola(lado) {
  return sprite(CELDA, CELDA, (p, g) => {
    p.r(...hacia(lado, 11, 3, 5, 10), 'azul2')
    p.r(...hacia(lado, 7, 4, 4, 8), 'azul2')
    p.r(...hacia(lado, 3, 6, 4, 4), 'azul2')
    iluminar(g)
  })
}

function cabeza(direccion, golpeada) {
  return sprite(CELDA, CELDA, (p, g) => {
    p.r(...hacia(OPUESTA[direccion], 8, 3, 8, 10), 'azul2')
    p.o(1, 1, 14, 14, 'azul2', 3)
    iluminar(g)
    for (const y of [2, 10]) {
      const [x0, y0] = hacia(direccion, 8, y, 4, 4)
      if (golpeada) {
        ;[0, 1, 2, 3].forEach((i) => {
          p.r(x0 + i, y0 + i, 1, 1, 'noche0')
          p.r(x0 + 3 - i, y0 + i, 1, 1, 'noche0')
        })
      } else {
        p.r(x0, y0, 4, 4, 'blanco')
        p.r(...hacia(direccion, 10, y + 1, 2, 2), 'noche0')
      }
    }
  })
}

// Se distinguen por la forma y no solo por el color: hoja, corona o gusano
const MANZANAS = {
  normal: (p) => {
    p.o(2, 4, 12, 11, 'rojo2', 3)
    p.o(9, 8, 5, 6, 'rojo1', 2)
    p.r(4, 6, 2, 3, 'rosa2')
    p.r(7, 2, 2, 4, 'cafe2')
    p.r(9, 1, 4, 2, 'verde3')
    p.r(9, 3, 2, 1, 'verde2')
  },
  gold: (p) => {
    p.o(2, 6, 12, 9, 'ambar', 3)
    p.o(9, 9, 5, 5, 'naranja', 2)
    p.r(4, 8, 2, 3, 'blanco')
    p.r(3, 4, 10, 3, 'amarillo')
    ;[3, 7, 11].forEach((x) => p.r(x, 1, 2, 3, 'amarillo'))
    p.r(7, 5, 2, 1, 'rojo2')
  },
  rotten: (p, g) => {
    p.o(2, 6, 12, 9, 'rosa0', 2)
    p.r(9, 10, 4, 4, 'cafe0')
    p.r(4, 11, 2, 2, 'cafe2')
    g.clearRect(2, 5, 4, 4) // mordida
    p.r(6, 8, 1, 1, 'arena')
    // gusano
    p.r(9, 3, 3, 5, 'verde3')
    p.r(11, 1, 3, 4, 'verde3')
    p.r(12, 2, 1, 1, 'noche0')
  },
}
const manzana = (tipo) => sprite(CELDA, CELDA, MANZANAS[tipo])

export const ARTE_SNAKE = { tablero, cuerpo, cola, cabeza, manzana }
