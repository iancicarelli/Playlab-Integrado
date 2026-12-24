/**
 * Avance de la descarga del reconocimiento de gestos. Los tamaños van escritos porque un servidor
 * que comprime no informa el tamaño final; una prueba los compara con los archivos.
 */
export const PESO_WASM = 13_793_942 // bytes
export const PESO_MODELO = 8_373_440
export const PESO_TOTAL = PESO_WASM + PESO_MODELO

/**
 * Devuelve la misma respuesta y avisa los bytes que van llegando.
 * @param {Response} respuesta
 * @param {(bytes: number) => void} alRecibir
 */
export function medir(respuesta, alRecibir) {
  if (!respuesta.ok || !respuesta.body) return respuesta
  const contador = new TransformStream({
    transform(trozo, salida) {
      alRecibir(trozo.byteLength)
      salida.enqueue(trozo)
    },
  })
  const { status, statusText, headers } = respuesta
  return new Response(respuesta.body.pipeThrough(contador), { status, statusText, headers })
}
