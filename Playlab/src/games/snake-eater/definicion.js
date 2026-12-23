import { crearTecladoYTactil } from '@/controles/ControlCombinado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import ControlPalabras, { reconocePalabras } from '@/controles/voz/ControlPalabras'
import fondo from './assets/background/vistas.jpg'
import musica from './assets/sounds/background_music.mp3'
import { GAME_HEIGHT, GAME_WIDTH } from './utils/constants'

/** Lo que Snake aporta a la pantalla común. La forma se describe en `PantallaJuego.vue`. */
export default {
  slug: 'snake-eater',
  ancho: GAME_WIDTH,
  alto: GAME_HEIGHT,
  cargarEscena: () => import('./EscenaSnake'),
  fondo,
  musica: { url: musica, volumen: 0.3 },
  objetivo:
    'Come manzanas para crecer. Evita los bordes, tu propio cuerpo y las manzanas podridas.',
  controles: {
    keyboard: {
      crear: crearTecladoYTactil,
      resumen: 'Flechas o WASD. En el teléfono, desliza el dedo.',
      instrucciones: [
        { icono: '⌨️', texto: 'Gira con las flechas o WASD' },
        { icono: '👆', texto: 'En pantalla táctil, desliza el dedo' },
      ],
    },
    voice: {
      crear: () => new ControlPalabras(),
      disponible: reconocePalabras,
      resumen: 'Di hacia dónde quieres girar.',
      instrucciones: [
        { icono: '🗣️', texto: 'Di «arriba», «abajo», «izquierda» o «derecha»' },
        { icono: '▶️', texto: 'Di «jugar» para empezar' },
      ],
      ayuda: 'También puedes decir «jugar»',
      nota: 'Según el navegador, el audio puede procesarse en los servidores de su fabricante.',
    },
    gesture: {
      crear: () =>
        new ControlGestos({
          palma: 'arriba',
          puno: 'abajo',
          victoria: 'izquierda',
          indice: 'derecha',
        }),
      etiquetas: { palma: 'Arriba', puno: 'Abajo', victoria: 'Izquierda', indice: 'Derecha' },
      resumen: 'Haz gestos con la mano frente a la cámara.',
      instrucciones: [
        { icono: '✋', texto: 'Arriba' },
        { icono: '✊', texto: 'Abajo' },
        { icono: '✌️', texto: 'Izquierda' },
        { icono: '☝️', texto: 'Derecha' },
      ],
      nota: 'Las imágenes no salen de tu dispositivo.',
    },
  },
}
