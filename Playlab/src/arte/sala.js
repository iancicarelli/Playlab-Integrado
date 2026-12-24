import { lienzo, perezoso, sprite } from './pincel'

const alfombra = () =>
  sprite(
    64,
    64,
    (p) => {
      p.r(0, 0, 64, 64, 'noche2')
      const z = (x, y, c) => {
        for (let i = 0; i < 4; i++) {
          p.r(x + i * 3, y + (i % 2) * 3, 3, 2, c)
          p.r(x + i * 3, y + 1, 1, 3, c)
        }
      }
      z(6, 8, 'rosa1')
      z(40, 38, 'azul2')
      z(34, 6, 'ambar')
      p.c(14, 38, 5, 'rosa0')
      p.c(14, 38, 2, 'noche2')
      p.o(48, 18, 7, 7, 'azul1')
      p.o(28, 52, 6, 6, 'verde2')
      ;[
        [4, 24],
        [30, 28],
        [56, 4],
        [58, 54],
        [22, 18],
        [8, 58],
        [44, 56],
      ].forEach(([x, y]) => {
        p.r(x, y, 3, 1, 'lavanda')
        p.r(x + 1, y - 1, 1, 3, 'lavanda')
      })
    },
    null,
  )
const muro = () =>
  sprite(
    32,
    32,
    (p) => {
      p.r(0, 0, 32, 32, 'noche1')
      p.r(0, 15, 32, 1, 'noche0')
      p.r(0, 31, 32, 1, 'noche0')
      p.r(7, 0, 1, 15, 'noche0')
      p.r(23, 16, 1, 15, 'noche0')
      p.r(8, 0, 30, 1, 'noche2')
      p.r(0, 0, 7, 1, 'noche2')
      p.r(0, 16, 23, 1, 'noche2')
      p.r(24, 16, 8, 1, 'noche2')
    },
    null,
  )

// Se amplían aquí: no todos los navegadores respetan `image-rendering` en un fondo de CSS
function fondo(crear) {
  const dibujado = crear()
  const grande = lienzo(dibujado.width * 3, dibujado.height * 3)
  const g = grande.getContext('2d')
  g.imageSmoothingEnabled = false
  g.drawImage(dibujado, 0, 0, grande.width, grande.height)
  return `url(${grande.toDataURL()})`
}

/** Muro de la sala, como `background-image`. */
export const fondoMuro = perezoso(() => fondo(muro))
/** Alfombra de la sala, como `background-image`. */
export const fondoAlfombra = perezoso(() => fondo(alfombra))
