import { lienzo, sprite } from './pincel'

// Guante de 32×36: todos los gestos salen de una sola construcción
function guante(dedos, pulgar, puno = 'rojo2', punoSombra = 'rojo1') {
  return sprite(32, 36, (p) => {
    const alto = [4, 2, 4, 8]
    p.o(9, 16, 20, 12, 'hueso', 2)
    p.r(25, 17, 3, 9, 'arena')
    p.r(12, 26, 14, 2, 'arena')
    dedos.forEach((arriba, i) => {
      const x = 9 + i * 5
      if (arriba) {
        p.o(x, alto[i], 4, 17 - alto[i], 'hueso')
        p.r(x + 3, alto[i] + 1, 1, 15 - alto[i], 'arena')
        p.r(x + 1, alto[i] + 1, 1, 3, 'blanco')
      } else {
        p.o(x, 13, 4, 8, 'hueso')
        p.r(x + 3, 14, 1, 6, 'arena')
        p.r(x, 20, 4, 1, 'gris1')
        p.r(x + 1, 14, 1, 2, 'blanco')
      }
    })
    if (pulgar) {
      p.o(2, 13, 5, 7, 'hueso')
      p.o(4, 17, 6, 7, 'hueso')
      p.r(3, 14, 1, 3, 'blanco')
      p.r(6, 22, 4, 2, 'arena')
    } else {
      p.o(8, 21, 13, 5, 'gris1')
      p.o(8, 20, 13, 5, 'hueso')
      p.r(10, 24, 10, 1, 'arena')
    }
    p.r(12, 28, 14, 1, 'gris1')
    p.o(10, 29, 18, 6, puno)
    p.r(23, 30, 4, 4, punoSombra)
    p.r(11, 33, 16, 1, punoSombra)
    p.r(12, 30, 5, 1, 'rosa2')
  })
}
const pulgarArriba = () =>
  sprite(32, 36, (p) => {
    p.o(11, 4, 6, 14, 'hueso', 2)
    p.r(15, 6, 1, 10, 'arena')
    p.r(12, 6, 1, 4, 'blanco')
    p.o(9, 14, 17, 18, 'hueso', 2)
    for (let i = 0; i < 4; i++) {
      p.r(17, 18 + i * 4, 9, 1, 'gris1')
      p.r(24, 15 + i * 4, 2, 3, 'arena')
    }
    p.r(10, 29, 9, 2, 'arena')
    p.o(2, 15, 7, 16, 'rojo2')
    p.r(3, 28, 5, 2, 'rojo1')
    p.r(3, 17, 1, 6, 'rosa2')
  })
function voltear(s) {
  const v = lienzo(s.width, s.height),
    g = v.getContext('2d')
  g.translate(0, s.height)
  g.scale(1, -1)
  g.drawImage(s, 0, 0)
  return v
}

/** Un guante por gesto, con los mismos nombres que `controles/gestos/gestos.js`. */
export const GUANTES = {
  palma: () => guante([1, 1, 1, 1], 1),
  puno: () => guante([0, 0, 0, 0], 0),
  indice: () => guante([1, 0, 0, 0], 0),
  victoria: () => guante([1, 1, 0, 0], 0),
  'pulgar-arriba': pulgarArriba,
  'pulgar-abajo': () => voltear(pulgarArriba()),
  'te-quiero': () => guante([1, 0, 0, 1], 1),
}
