import { crearTecladoYToque } from '@/controles/ControlCombinado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import ControlVolumen from '@/controles/voz/ControlVolumen'
import { ALTO, ANCHO } from './Carrera'

/** Lo que Dino Rush aporta a la pantalla común. La forma se describe en `PantallaJuego.vue`. */
export default {
  slug: 'dino-rush',
  ancho: ANCHO / 2,
  alto: ALTO / 2,
  cargarEscena: () => import('./EscenaDino'),
  objetivo: 'Salta los cactus. Cada vez corres más rápido y vienen más juntos.',
  controles: {
    keyboard: {
      crear: crearTecladoYToque,
      toque: 'Toca para saltar',
      resumen: 'Espacio o flecha arriba. En el teléfono, toca la pantalla.',
      instrucciones: [
        { dibujo: 'teclado', texto: 'Salta con espacio o flecha arriba' },
        { dibujo: 'indice', texto: 'En pantalla táctil, toca en cualquier parte' },
      ],
    },
    voice: {
      crear: () => new ControlVolumen(),
      resumen: 'Haz un sonido corto para saltar.',
      instrucciones: [
        { dibujo: 'voz', texto: 'Di «¡ya!» o haz un sonido corto para saltar' },
        { dibujo: 'silencio', texto: 'Guarda silencio antes del siguiente salto' },
      ],
      nota: 'El sonido se analiza en tu dispositivo: no se graba ni se envía.',
    },
    gesture: {
      crear: () => new ControlGestos({ palma: 'accion' }),
      etiquetas: { palma: '¡Salta!', puno: 'Listo' },
      resumen: 'Abre la mano frente a la cámara para saltar.',
      instrucciones: [
        { dibujo: 'puno', texto: 'Espera con el puño cerrado' },
        { dibujo: 'palma', texto: 'Abre la mano para saltar' },
      ],
      nota: 'Las imágenes no salen de tu dispositivo.',
    },
  },
}
