/**
 * Elige al azar una celda que no esté ocupada.
 *
 * @param {number} columnas
 * @param {number} filas
 * @param {{ x: number, y: number }[]} ocupadas
 * @param {() => number} [azar] - número de 0 a 1, sin incluir el 1
 * @returns {{ x: number, y: number } | null} `null` si no queda ninguna
 */
export default function celdaLibre(columnas, filas, ocupadas, azar = Math.random) {
  const indices = new Set(ocupadas.map(({ x, y }) => y * columnas + x))
  const libres = []
  for (let i = 0; i < columnas * filas; i++) {
    if (!indices.has(i)) libres.push(i)
  }
  if (libres.length === 0) return null
  const elegida = libres[Math.floor(azar() * libres.length)]
  return { x: elegida % columnas, y: Math.floor(elegida / columnas) }
}
