/** Gestos que reconoce el modelo de MediaPipe, con el nombre que usan los juegos. */
export const GESTOS = {
  puno: { modelo: 'Closed_Fist', etiqueta: 'Puño' },
  palma: { modelo: 'Open_Palm', etiqueta: 'Palma' },
  indice: { modelo: 'Pointing_Up', etiqueta: 'Índice arriba' },
  victoria: { modelo: 'Victory', etiqueta: 'Victoria' },
  'pulgar-arriba': { modelo: 'Thumb_Up', etiqueta: 'Pulgar arriba' },
  'pulgar-abajo': { modelo: 'Thumb_Down', etiqueta: 'Pulgar abajo' },
  'te-quiero': { modelo: 'ILoveYou', etiqueta: 'Te quiero' },
}

const NOMBRE_POR_MODELO = Object.fromEntries(
  Object.entries(GESTOS).map(([nombre, { modelo }]) => [modelo, nombre]),
)

/** Devuelve `null` si el modelo ve una mano pero ningún gesto conocido. */
export const nombreDeGesto = (modelo) => NOMBRE_POR_MODELO[modelo] ?? null
