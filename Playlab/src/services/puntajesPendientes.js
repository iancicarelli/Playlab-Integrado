// Puntajes que todavía no llegan al ranking: el mejor de cada juego. Están en sessionStorage para que
// en un equipo compartido no pasen a la cuenta de quien entre otro día.
const CLAVE = 'playlab-puntajes-pendientes'

export function pendientes() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE)) ?? {}
  } catch {
    return {}
  }
}

function guardar(puntajes) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(puntajes))
  } catch {
    // Sin almacenamiento no se pueden conservar
  }
}

export function agregarPendiente(slug, puntaje) {
  const actuales = pendientes()
  if (puntaje > (actuales[slug] ?? 0)) guardar({ ...actuales, [slug]: puntaje })
}

/** Conserva uno mejor que se haya agregado mientras se enviaba este. */
export function quitarPendiente(slug, puntaje) {
  const { [slug]: actual, ...resto } = pendientes()
  if (actual <= puntaje) guardar(resto)
}

export const borrarPendientes = () => guardar({})
