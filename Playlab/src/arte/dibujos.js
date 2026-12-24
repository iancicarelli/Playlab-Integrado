import { GUANTES } from './guantes'
import { ICONOS } from './iconos'
import { perezoso } from './pincel'

const DIBUJOS = Object.fromEntries(
  Object.entries({ ...GUANTES, ...ICONOS }).map(([nombre, crear]) => [nombre, perezoso(crear)]),
)

/** Nombres que acepta `<DibujoPixel nombre="…">`: los guantes y los íconos. */
export const NOMBRES_DE_DIBUJOS = Object.keys(DIBUJOS)

/** @returns {HTMLCanvasElement} compartido: copiarlo, no modificarlo */
export const dibujo = (nombre) => DIBUJOS[nombre]()
