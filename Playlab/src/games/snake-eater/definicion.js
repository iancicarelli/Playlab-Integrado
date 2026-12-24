import { crearTecladoYTactil } from '@/controles/ControlCombinado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import ControlPalabras, { reconocePalabras } from '@/controles/voz/ControlPalabras'
import musica from './assets/musica.mp3'
import { GAME_HEIGHT, GAME_WIDTH } from './utils/constants'

/** Lo que Snake aporta a la pantalla común. La forma se describe en `PantallaJuego.vue`. */
export default {
  slug: 'snake-eater',
  ancho: GAME_WIDTH / 2,
  alto: GAME_HEIGHT / 2,
  cargarEscena: () => import('./EscenaSnake'),
  musica: { url: musica, volumen: 0.3 },
  objetivo:
    'Come manzanas para crecer. Evita los bordes, tu propio cuerpo y las manzanas podridas.',
  controles: {
    keyboard: {
      crear: crearTecladoYTactil,
      toque: 'Desliza el dedo para girar',
      resumen: 'Flechas o WASD. En el teléfono, desliza el dedo.',
      instrucciones: [
        { dibujo: 'teclado', texto: 'Gira con las flechas o WASD' },
        { dibujo: 'indice', texto: 'En pantalla táctil, desliza el dedo' },
      ],
    },
    voice: {
      crear: () => new ControlPalabras(),
      disponible: reconocePalabras,
      resumen: 'Di hacia dónde quieres girar.',
      instrucciones: [
        { dibujo: 'voz', texto: 'Di «arriba», «abajo», «izquierda» o «derecha»' },
        { dibujo: 'jugar', texto: 'Di «jugar» para empezar' },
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
        { dibujo: 'palma', texto: 'Arriba' },
        { dibujo: 'puno', texto: 'Abajo' },
        { dibujo: 'victoria', texto: 'Izquierda' },
        { dibujo: 'indice', texto: 'Derecha' },
      ],
      nota: 'Las imágenes no salen de tu dispositivo.',
    },
  },
}
