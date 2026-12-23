import ControlTeclado from '@/controles/ControlTeclado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import { GESTOS } from '@/controles/gestos/gestos'
import fondo from './assets/fondo.webp'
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
  { icono: '👀', texto: 'Mira la secuencia de gestos' },
  { icono: '🧠', texto: 'Repítela en el mismo orden' },
  { icono: '❤️', texto: 'Tienes 3 vidas y 8 segundos por gesto' },
]

/** Lo que Simon aporta a la pantalla común. La forma se describe en `PantallaJuego.vue`. */
export default {
  slug: 'simon-gesture',
  ancho: ANCHO,
  alto: ALTO,
  cargarEscena: () => import('./EscenaSimon'),
  fondo,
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
      instrucciones: [...instrucciones, { icono: '✋', texto: 'Mantén cada gesto medio segundo' }],
      nota: 'Las imágenes no salen de tu dispositivo.',
    },
    keyboard: {
      crear: () => new ControlTeclado(window, TECLAS),
      botones: NOMBRES.map((accion) => ({
        accion,
        icono: GESTOS[accion].icono,
        nombre: GESTOS[accion].etiqueta,
      })),
      resumen: 'Toca los botones o usa las teclas 1 a 7.',
      instrucciones: [
        ...instrucciones,
        { icono: '👆', texto: 'Usa los botones o las teclas 1 a 7' },
      ],
    },
  },
}
