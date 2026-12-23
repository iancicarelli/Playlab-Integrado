// Mejor puntaje de cada juego en este navegador. La cuenta y el ranking van aparte (5.6 del plan).
const CLAVE = 'playlab-mejores-marcas'

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? {}
  } catch {
    return {} // almacenamiento bloqueado o dañado
  }
}

export function mejorMarca(slug) {
  const marca = leer()[slug]
  return Number.isFinite(marca) ? marca : 0
}

export function guardarMarca(slug, puntaje) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), [slug]: puntaje }))
  } catch {
    // Sin almacenamiento, la marca dura hasta salir del juego
  }
}
