import { crearTecladoYTactil } from '@/controles/ControlCombinado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import ControlPalabras from '@/controles/voz/ControlPalabras'

const GESTOS_SNAKE = {
  palma: 'arriba',
  puno: 'abajo',
  victoria: 'izquierda',
  indice: 'derecha',
}

/** @param {'keyboard'|'voice'|'gesture'} tipo - valor de `?control=` */
export default function crearControl(tipo) {
  if (tipo === 'voice') return new ControlPalabras()
  if (tipo === 'gesture') return new ControlGestos(GESTOS_SNAKE)
  return crearTecladoYTactil()
}
