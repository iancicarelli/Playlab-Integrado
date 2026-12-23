import { crearTecladoYToque } from '@/controles/ControlCombinado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import ControlVolumen from '@/controles/voz/ControlVolumen'
import { ALTO, ANCHO } from './Carrera'
import fondo from './assets/fondo.webp'

/** Lo que Dino Rush aporta a la pantalla común. La forma se describe en `PantallaJuego.vue`. */
export default {
  slug: 'dino-rush',
  ancho: ANCHO,
  alto: ALTO,
  cargarEscena: () => import('./EscenaDino'),
  fondo,
  objetivo: 'Salta los cactus. Cada vez corres más rápido y vienen más juntos.',
  controles: {
    keyboard: {
      crear: crearTecladoYToque,
      resumen: 'Espacio o flecha arriba. En el teléfono, toca la pantalla.',
      instrucciones: [
        { icono: '⌨️', texto: 'Salta con espacio o flecha arriba' },
        { icono: '👆', texto: 'En pantalla táctil, toca en cualquier parte' },
      ],
    },
    voice: {
      crear: () => new ControlVolumen(),
      resumen: 'Haz un sonido corto para saltar.',
      instrucciones: [
        { icono: '🗣️', texto: 'Di «¡ya!» o haz un sonido corto para saltar' },
        { icono: '🤫', texto: 'Guarda silencio antes del siguiente salto' },
      ],
      nota: 'El sonido se analiza en tu dispositivo: no se graba ni se envía.',
    },
    gesture: {
      crear: () => new ControlGestos({ palma: 'accion' }),
      etiquetas: { palma: '¡Salta!', puno: 'Listo' },
      resumen: 'Abre la mano frente a la cámara para saltar.',
      instrucciones: [
        { icono: '✊', texto: 'Espera con el puño cerrado' },
        { icono: '✋', texto: 'Abre la mano para saltar' },
      ],
      nota: 'Las imágenes no salen de tu dispositivo.',
    },
  },
}
