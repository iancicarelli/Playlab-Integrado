import Control from './Control'
import ControlTeclado from './ControlTeclado'
import ControlTactil from './ControlTactil'

/** Une varios controles y los presenta como uno solo. */
export default class ControlCombinado extends Control {
  #controles

  constructor(controles) {
    super()
    this.#controles = controles
  }

  iniciar() {
    if (this.estado !== 'detenido') return
    for (const control of this.#controles) {
      control.alActuar(({ nombre, fase }) => {
        if (fase === 'inicio') this.empezar(nombre, control)
        else this.terminar(nombre, control)
      })
      control.iniciar()
    }
    this.cambiarEstado('listo')
  }

  detener() {
    this.#controles.forEach((control) => control.detener())
    super.detener()
  }
}

/** Control del modo `keyboard`: teclado y pantalla táctil a la vez. */
export const crearTecladoYTactil = () =>
  new ControlCombinado([new ControlTeclado(), new ControlTactil()])

/** Igual, para juegos de un solo botón: tocar actúa al instante y no hay deslizamientos. */
export const crearTecladoYToque = () =>
  new ControlCombinado([
    new ControlTeclado(),
    new ControlTactil(undefined, undefined, { desliza: false }),
  ])
