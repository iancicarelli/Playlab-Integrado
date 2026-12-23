import { crearTecladoYTactil } from '@/controles/ControlCombinado'
import AdaptadorDireccion from './AdaptadorDireccion'
import GestureController from './GestureController'
import VoiceController from './VoiceController'

export default function crearControl(tipo) {
  switch (tipo) {
    case 'voice':
      return new AdaptadorDireccion(new VoiceController())
    case 'gesture':
      return new AdaptadorDireccion(new GestureController())
    default:
      return crearTecladoYTactil()
  }
}
