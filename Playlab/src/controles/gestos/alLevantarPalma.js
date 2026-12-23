const MANTENER = 700 // ms

/**
 * Avisa cuando el jugador levanta la palma y la mantiene un momento. Si ya la tenía levantada al
 * llamar esta función, primero debe bajarla: así un gesto del juego no vale como «empezar».
 *
 * @param {import('./ControlGestos').default} control
 * @param {() => void} callback
 * @returns {() => void} función para dejar de escuchar
 */
export default function alLevantarPalma(control, callback) {
  let bajada = false
  let desde = null
  return control.alDetectar(({ estable }) => {
    if (estable !== 'palma') {
      bajada = true
      desde = null
      return
    }
    if (!bajada) return
    const ahora = performance.now()
    desde ??= ahora
    if (ahora - desde < MANTENER) return
    bajada = false
    callback()
  })
}
