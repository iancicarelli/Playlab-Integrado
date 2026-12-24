import { P } from '@/arte/paleta'

// Pares de puntos que unen la palma y cada dedo, según la numeración de MediaPipe
const UNIONES = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
  [0, 17, 18, 19, 20],
  [5, 9, 13, 17],
]

/** Dibuja la mano detectada. `puntos` viene en proporción (0 a 1); con `null` limpia el lienzo. */
export default function dibujarMano(lienzo, puntos, color = P.verde3) {
  const contexto = lienzo.getContext('2d')
  const { width, height } = lienzo
  contexto.clearRect(0, 0, width, height)
  if (!puntos) return

  contexto.lineWidth = Math.max(2, width / 100)
  contexto.lineJoin = 'round'
  contexto.strokeStyle = color
  contexto.beginPath()
  for (const union of UNIONES) {
    union.forEach((i, orden) => {
      const { x, y } = puntos[i]
      if (orden === 0) contexto.moveTo(x * width, y * height)
      else contexto.lineTo(x * width, y * height)
    })
  }
  contexto.stroke()

  contexto.fillStyle = P.blanco
  const lado = contexto.lineWidth * 1.8
  for (const { x, y } of puntos) {
    contexto.fillRect(x * width - lado / 2, y * height - lado / 2, lado, lado)
  }
}
