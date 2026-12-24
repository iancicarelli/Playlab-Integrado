import { crearTecladoYToque } from '@/controles/ControlCombinado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import ControlVolumen from '@/controles/voz/ControlVolumen'
import { ALTO, ANCHO } from './Vuelo'

/** Lo que UFO Evader aporta a la pantalla común. La forma se describe en `PantallaJuego.vue`. */
export default {
  slug: 'ufo-evader',
  ancho: ANCHO / 2,
  alto: ALTO / 2,
  cargarEscena: () => import('./EscenaUfo'),
  objetivo: 'Esquiva los asteroides sin tocar el borde de arriba ni el de abajo.',
  controles: {
    keyboard: {
      crear: crearTecladoYToque,
      toque: 'Mantén para subir',
      resumen: 'Mantén espacio o flecha arriba. En el teléfono, mantén el dedo en la pantalla.',
      instrucciones: [
        { dibujo: 'teclado', texto: 'Mantén espacio o flecha arriba para subir' },
        { dibujo: 'indice', texto: 'En pantalla táctil, mantén el dedo apoyado' },
        { dibujo: 'bajar', texto: 'Suelta para bajar' },
      ],
    },
    voice: {
      crear: () => new ControlVolumen(),
      resumen: 'Sostén un «aaah» para subir.',
      instrucciones: [
        { dibujo: 'voz', texto: 'Sostén un «aaah» para subir' },
        { dibujo: 'silencio', texto: 'Guarda silencio para bajar' },
      ],
      nota: 'El sonido se analiza en tu dispositivo: no se graba ni se envía.',
    },
    gesture: {
      crear: () => new ControlGestos({ palma: 'accion' }),
      etiquetas: { palma: 'Subir', puno: 'Bajar' },
      resumen: 'Abre la mano para subir y ciérrala para bajar.',
      instrucciones: [
        { dibujo: 'palma', texto: 'Mano abierta: subir' },
        { dibujo: 'puno', texto: 'Puño: bajar' },
      ],
      nota: 'Las imágenes no salen de tu dispositivo.',
    },
  },
}
