import { GAME_IDS } from '@/games/catalogo'
import { mejorMarca } from '@/juego/mejoresMarcas'
import { api } from './api'
import { sesion } from './sesion'

const MAXIMO = 50 // lo más que entrega la API

/** Puntaje como en el marcador de una máquina: `360` → `00360`. */
export const marcador = (puntaje) => String(puntaje).padStart(5, '0')

/**
 * Los primeros `cuantos` puestos y, si no está entre ellos, la fila de quien juega.
 *
 * Sin cuenta, o si su puntaje aún no se envía, la fila propia muestra la mejor marca de este
 * navegador y no tiene puesto.
 *
 * @returns {Promise<{ puesto: number|string, nombre: string, puntaje: number, propia: boolean }[]>}
 */
export async function cargarRecords(slug, cuantos) {
  const { entries } = await api.ranking(GAME_IDS[slug], MAXIMO)
  const usuario = sesion.value?.usuario
  const filas = entries.map(({ username, score }, i) => {
    const propia = username === usuario
    return { puesto: i + 1, nombre: propia ? 'tú' : username, puntaje: score, propia }
  })

  const visibles = filas.slice(0, cuantos)
  if (visibles.some(({ propia }) => propia)) return visibles

  const propia = filas.find((fila) => fila.propia)
  const marca = mejorMarca(slug)
  if (propia) visibles.push(propia)
  else if (marca > 0) visibles.push({ puesto: '–', nombre: 'tú', puntaje: marca, propia: true })
  return visibles
}
