import { crearTecladoYToque } from '@/controles/ControlCombinado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import ControlVolumen from '@/controles/voz/ControlVolumen'
import { ALTO, ANCHO } from './Vuelo'

/** Lo que UFO Evader aporta a la pantalla común. La forma se describe en `PantallaJuego.vue`. */
export default {
  slug: 'ufo-evader',
  ancho: ANCHO,
  alto: ALTO,
  cargarEscena: () => import('./EscenaUfo'),
  objetivo: 'Esquiva los asteroides sin tocar el borde de arriba ni el de abajo.',
  controles: {
    keyboard: {
      crear: crearTecladoYToque,
      resumen: 'Mantén espacio o flecha arriba. En el teléfono, mantén el dedo en la pantalla.',
      instrucciones: [
        { icono: '⌨️', texto: 'Mantén espacio o flecha arriba para subir' },
        { icono: '👆', texto: 'En pantalla táctil, mantén el dedo apoyado' },
        { icono: '⬇️', texto: 'Suelta para bajar' },
      ],
    },
    voice: {
      crear: () => new ControlVolumen(),
      resumen: 'Sostén un «aaah» para subir.',
      instrucciones: [
        { icono: '🗣️', texto: 'Sostén un «aaah» para subir' },
        { icono: '🤫', texto: 'Guarda silencio para bajar' },
      ],
      nota: 'El sonido se analiza en tu dispositivo: no se graba ni se envía.',
    },
    gesture: {
      crear: () => new ControlGestos({ palma: 'accion' }),
      etiquetas: { palma: 'Subir', puno: 'Bajar' },
      resumen: 'Abre la mano para subir y ciérrala para bajar.',
      instrucciones: [
        { icono: '✋', texto: 'Mano abierta: subir' },
        { icono: '✊', texto: 'Puño: bajar' },
      ],
      nota: 'Las imágenes no salen de tu dispositivo.',
    },
  },
}
