import { GAME_IDS } from '@/games/catalogo'
import { guardarMarca, mejorMarca } from '@/juego/mejoresMarcas'
import { api } from './api'
import {
  agregarPendiente,
  borrarPendientes,
  pendientes,
  quitarPendiente,
} from './puntajesPendientes'
import { abrirSesion, cerrarSesion, haySesion } from './sesion'

const SLUGS = Object.fromEntries(Object.entries(GAME_IDS).map(([slug, id]) => [id, slug]))

// Las mismas reglas están en el backend, en AuthController.java
export const REGLAS = {
  usuario: {
    patron: '[A-Za-z0-9_\\-]{3,20}',
    texto: 'De 3 a 20 letras sin tilde, números, - o _.',
  },
  clave: { minimo: 8, maximo: 72, texto: 'Al menos 8 caracteres.' },
}

/**
 * Las dos abren la sesión y envían los puntajes logrados antes de entrar.
 * @returns {Promise<string[]>} juegos cuyo puntaje pendiente se guardó
 */
export const entrar = (usuario, clave) => iniciar(api.entrar(usuario, clave))
export const registrar = (usuario, clave) => iniciar(api.registrar(usuario, clave))

async function iniciar(peticion) {
  const { username, token, expiresAt } = await peticion
  abrirSesion({ usuario: username, token, expira: expiresAt })
  const { enviados } = await enviarPendientes()
  await traerMarcas()
  return enviados
}

export function salir() {
  borrarPendientes() // son de esta cuenta: no deben pasar a la siguiente
  cerrarSesion()
}

/** Al abrir la página: envía lo que haya quedado pendiente y actualiza las marcas. */
export async function sincronizar() {
  if (!haySesion()) return
  await enviarPendientes()
  await traerMarcas()
}

/**
 * @returns {Promise<'listo'|'sin-sesion'|'vencida'|'rechazado'|'error'>} salvo con 'listo' y
 *   'rechazado', el puntaje queda pendiente
 */
export async function enviarPuntaje(slug, puntaje) {
  agregarPendiente(slug, puntaje)
  if (!haySesion()) return 'sin-sesion'
  const { rechazados } = await enviarPendientes()
  if (rechazados.includes(slug)) return 'rechazado'
  if (!haySesion()) return 'vencida'
  return pendientes()[slug] ? 'error' : 'listo'
}

async function enviarPendientes() {
  const enviados = []
  const rechazados = []
  for (const [slug, puntaje] of Object.entries(pendientes())) {
    try {
      const { score } = await api.enviarPuntaje(GAME_IDS[slug], puntaje)
      guardarMarca(slug, score)
      enviados.push(slug)
    } catch (error) {
      // Solo tiene sentido reintentar si el problema no es el puntaje
      if (![400, 404].includes(error.estado)) break
      rechazados.push(slug)
    }
    quitarPendiente(slug, puntaje)
  }
  return { enviados, rechazados }
}

/** La mejor marca de la cuenta puede venir de otro equipo. */
async function traerMarcas() {
  try {
    const { scores } = await api.perfil()
    for (const { gameId, score } of scores) {
      const slug = SLUGS[gameId]
      if (slug && score > mejorMarca(slug)) guardarMarca(slug, score)
    }
  } catch {
    // Se vuelve a intentar al abrir la página
  }
}
