import { P } from './paleta'

/*
 * Herramientas para dibujar pixel art por código. `pincel(g)` trabaja en píxeles enteros con los
 * nombres de color de la paleta: `r` rectángulo, `o` rectángulo sin esquinas y `c` círculo.
 */

/** Crea el dibujo la primera vez que se pide y lo reutiliza después. */
export function perezoso(crear) {
  let hecho
  return () => (hecho ??= crear())
}

export const lienzo = (w, h) =>
  Object.assign(document.createElement('canvas'), { width: w, height: h })
export const pincel = (g) => ({
  r(x, y, w, h, c) {
    g.fillStyle = P[c]
    g.fillRect(Math.round(x), Math.round(y), w, h)
  },
  // Rectángulo con esquinas quitadas: la forma redonda básica
  o(x, y, w, h, c, e = 1) {
    g.fillStyle = P[c]
    for (let i = 0; i < h; i++) {
      const q = Math.max(0, e - Math.min(i, h - 1 - i))
      g.fillRect(x + q, y + i, w - 2 * q, 1)
    }
  },
  c(x, y, radio, c) {
    g.fillStyle = P[c]
    for (let i = -radio; i <= radio; i++) {
      const m = Math.round(Math.sqrt(radio * radio + radio - i * i))
      g.fillRect(Math.round(x) - m, Math.round(y) + i, 2 * m + 1, 1)
    }
  },
})
// Crea un dibujo y le agrega un contorno oscuro de 1 px
export function sprite(w, h, dibujar, contorno = 'noche0') {
  const s = lienzo(w, h),
    g = s.getContext('2d')
  dibujar(pincel(g), g)
  if (!contorno) return s
  const d = g.getImageData(0, 0, w, h).data,
    lleno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0
  g.fillStyle = P[contorno]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (
        !lleno(x, y) &&
        (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1))
      )
        g.fillRect(x, y, 1, 1)
  return s
}
export const azar = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646

// Letra de 5 px de alto para los rótulos dibujados
const L = {
  A: '010101111101101',
  D: '110101101101110',
  E: '111100110100111',
  F: '111100110100100',
  G: '011100101101011',
  I: '111010010010111',
  K: '101101110101101',
  M: '1000111011101011000110001',
  N: '10011101111110111001',
  O: '010101101101010',
  R: '110101110101101',
  S: '011100010001110',
  T: '111010010010010',
  U: '101101101101111',
  V: '101101101101010',
  H: '101101111101101',
  ' ': '0000000000',
}
export function letras(p, texto, x, y, c) {
  for (const l of texto) {
    const m = L[l],
      w = m.length / 5
    for (let i = 0; i < m.length; i++)
      if (m[i] === '1') p.r(x + (i % w), y + Math.floor(i / w), 1, 1, c)
    x += w + 1
  }
}
export const anchoLetras = (t) => [...t].reduce((n, l) => n + L[l].length / 5 + 1, -1)

/**
 * Texto con la letra de los títulos, sin suavizado y con contorno. La letra debe estar cargada.
 * @param {number} alto - tamaño de letra, en píxeles del dibujo
 */
export function rotulo(texto, alto, color = 'hueso') {
  const fuente = `700 ${alto}px 'Pixelify Sans', sans-serif`
  const medida = lienzo(1, 1).getContext('2d')
  medida.font = fuente
  const ancho = Math.ceil(medida.measureText(texto).width) + 4
  return sprite(ancho, Math.round(alto * 1.4), (p, g) => {
    g.font = fuente
    g.fillStyle = P[color]
    g.fillText(texto, 2, alto)
    const imagen = g.getImageData(0, 0, g.canvas.width, g.canvas.height)
    for (let i = 3; i < imagen.data.length; i += 4) imagen.data[i] = imagen.data[i] > 110 ? 255 : 0
    g.putImageData(imagen, 0, 0)
  })
}

/** Duplica el tamaño sin agrandar los píxeles: suaviza las diagonales (algoritmo Scale2x). */
export function ampliar(dibujado) {
  const { width: w, height: h } = dibujado
  const origen = new Uint32Array(dibujado.getContext('2d').getImageData(0, 0, w, h).data.buffer)
  const en = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : origen[y * w + x])
  const grande = lienzo(w * 2, h * 2)
  const g = grande.getContext('2d')
  const imagen = g.createImageData(w * 2, h * 2)
  const destino = new Uint32Array(imagen.data.buffer)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [e, arriba, izquierda] = [en(x, y), en(x, y - 1), en(x - 1, y)]
      const [derecha, abajo] = [en(x + 1, y), en(x, y + 1)]
      const esquina = arriba !== abajo && izquierda !== derecha
      const i = y * 2 * w * 2 + x * 2
      destino[i] = esquina && izquierda === arriba ? izquierda : e
      destino[i + 1] = esquina && arriba === derecha ? derecha : e
      destino[i + w * 2] = esquina && izquierda === abajo ? izquierda : e
      destino[i + w * 2 + 1] = esquina && abajo === derecha ? derecha : e
    }
  }
  g.putImageData(imagen, 0, 0)
  return grande
}
