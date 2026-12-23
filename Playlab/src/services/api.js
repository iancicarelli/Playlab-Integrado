import { cerrarSesion, sesion } from './sesion'

// Vacía si el front y la API comparten dominio. Ver .env.example
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

/** `estado` es el código HTTP, o 0 si no hubo respuesta. `errores` trae el motivo por campo. */
export class ErrorDeApi extends Error {
  constructor(mensaje, estado, errores = {}) {
    super(mensaje)
    this.name = 'ErrorDeApi'
    this.estado = estado
    this.errores = errores
  }
}

async function pedir(ruta, { datos, conSesion = false } = {}) {
  const token = conSesion ? sesion.value?.token : null
  let respuesta
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: datos ? 'POST' : 'GET',
      headers: {
        ...(datos && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: datos && JSON.stringify(datos),
    })
  } catch {
    throw new ErrorDeApi('No se pudo conectar con el servidor. Inténtalo de nuevo.', 0)
  }

  const contenido = await respuesta.json().catch(() => null)
  if (respuesta.ok) return contenido

  // Si mientras tanto se abrió otra sesión, esa sigue siendo válida
  if (respuesta.status === 401 && token && token === sesion.value?.token) cerrarSesion()
  throw new ErrorDeApi(
    contenido?.detail ?? 'Ocurrió un error inesperado.',
    respuesta.status,
    contenido?.errors,
  )
}

/** Único cliente HTTP. Las acciones de la cuenta están en `cuenta.js`. */
export const api = {
  entrar: (username, password) => pedir('/auth/log-in', { datos: { username, password } }),
  registrar: (username, password) => pedir('/auth/sign-up', { datos: { username, password } }),
  perfil: () => pedir('/api/profile', { conSesion: true }),
  enviarPuntaje: (gameId, score) =>
    pedir('/api/scores', { datos: { gameId, score }, conSesion: true }),
  ranking: (gameId, limite = 15) =>
    pedir(`/api/scores/leaderboard?gameId=${gameId}&limit=${limite}`),
}
