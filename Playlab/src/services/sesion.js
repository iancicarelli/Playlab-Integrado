import { ref } from 'vue'

const CLAVE = 'playlab-sesion'

function leer() {
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE))
    return guardada?.token && Date.parse(guardada.expira) > Date.now() ? guardada : null
  } catch {
    return null // almacenamiento bloqueado o dañado
  }
}

/** Sesión abierta, `{ usuario, token, expira }`, o `null`. Es reactiva. */
export const sesion = ref(leer())

export function abrirSesion(nueva) {
  sesion.value = nueva
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nueva))
  } catch {
    // Sin almacenamiento, la sesión dura hasta cerrar la página
  }
}

export function cerrarSesion() {
  sesion.value = null
  try {
    localStorage.removeItem(CLAVE)
  } catch {
    // no había nada guardado
  }
}

/** Cierra la sesión si ya venció. Llamarla antes de depender de ella. */
export function haySesion() {
  if (sesion.value && Date.parse(sesion.value.expira) <= Date.now()) cerrarSesion()
  return sesion.value !== null
}

// Entrar o salir en otra pestaña también vale en esta
globalThis.window?.addEventListener('storage', ({ key }) => {
  if (key === CLAVE || key === null) sesion.value = leer()
})
