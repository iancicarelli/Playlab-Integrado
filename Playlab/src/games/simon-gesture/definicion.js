import ControlTeclado from '@/controles/ControlTeclado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import { GESTOS } from '@/controles/gestos/gestos'
import musica from './assets/musica.mp3'
import { ALTO, ANCHO } from './medidas'

const NOMBRES = Object.keys(GESTOS)

// Teclas 1 a 7, también las del teclado numérico
const TECLAS = Object.fromEntries(
  NOMBRES.flatMap((nombre, i) => [
    [`Digit${i + 1}`, nombre],
    [`Numpad${i + 1}`, nombre],
  ]),
)

const instrucciones = [
  { dibujo: 'ojo', texto: 'Mira la secuencia de gestos' },
  { dibujo: 'victoria', texto: 'Repítela en el mismo orden' },
  { dibujo: 'corazon', texto: 'Tienes 3 vidas y 8 segundos por gesto' },
]

/** Lo que Simon aporta a la pantalla común. La forma se describe en `PantallaJuego.vue`. */
export default {
  slug: 'simon-gesture',
  ancho: ANCHO / 2,
  alto: ALTO / 2,
  cargarEscena: () => import('./EscenaSimon'),
  musica: { url: musica, volumen: 0.15 }, // baja: las notas ayudan a recordar
  objetivo: 'Memoriza la secuencia de gestos y repítela. Cada ronda suma uno.',
  controles: {
    gesture: {
      // Un gesto de paso contaría como error, así que hay que mantenerlo más que en otros juegos
      crear: () =>
        new ControlGestos(Object.fromEntries(NOMBRES.map((nombre) => [nombre, nombre])), {
          confirmar: 500,
        }),
      resumen: 'Haz cada gesto con la mano frente a la cámara.',
      instrucciones: [
        ...instrucciones,
        { dibujo: 'reloj', texto: 'Mantén cada gesto medio segundo' },
      ],
      nota: 'Las imágenes no salen de tu dispositivo.',
    },
    keyboard: {
      crear: () => new ControlTeclado(window, TECLAS),
      botones: NOMBRES.map((accion) => ({
        accion,
        dibujo: accion,
        nombre: GESTOS[accion].etiqueta,
      })),
      resumen: 'Toca los botones o usa las teclas 1 a 7.',
      instrucciones: [
        ...instrucciones,
        { dibujo: 'indice', texto: 'Usa los botones o las teclas 1 a 7' },
      ],
    },
  },
}
