import { sesion } from '@/services/sesion'

// Mejor puntaje de cada juego en este navegador: uno para quien juega sin cuenta y otro por cada
// cuenta, que `services/cuenta.js` mantiene al día con el servidor.
const clave = () => {
  const usuario = sesion.value?.usuario
  return usuario ? `playlab-mejores-marcas:${usuario}` : 'playlab-mejores-marcas'
}

function leer() {
  try {
    return JSON.parse(localStorage.getItem(clave())) ?? {}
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
    localStorage.setItem(clave(), JSON.stringify({ ...leer(), [slug]: puntaje }))
  } catch {
    // Sin almacenamiento, la marca dura hasta salir del juego
  }
}
