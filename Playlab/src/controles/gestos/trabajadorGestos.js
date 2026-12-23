/**
 * Worker que reconoce gestos con MediaPipe. Va en un hilo aparte para no frenar el juego.
 *
 * Recibe { tipo: 'cargar' } y { tipo: 'cuadro', imagen, tiempo }.
 * Responde { tipo: 'cargado' }, { tipo: 'resultado', gesto, confianza, puntos } y { tipo: 'error' }.
 */
import { GestureRecognizer } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_module_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_module_internal.wasm?url'
import modelAssetPath from './gesture_recognizer.task?url'

// MediaPipe envía métricas de uso a Google y no ofrece una opción para desactivarlas. Este worker
// solo puede pedir archivos al propio sitio.
const fetchOriginal = self.fetch.bind(self)
self.fetch = (recurso, opciones) => {
  const url = new URL(recurso instanceof Request ? recurso.url : recurso, self.location.href)
  if (url.origin !== self.location.origin) {
    return Promise.reject(new TypeError(`Petición externa bloqueada: ${url.origin}`))
  }
  return fetchOriginal(recurso, opciones)
}

let reconocedor = null

async function cargar() {
  reconocedor = await GestureRecognizer.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    { baseOptions: { modelAssetPath }, runningMode: 'VIDEO', numHands: 1 },
  )
  self.postMessage({ tipo: 'cargado' })
}

function reconocer({ imagen, tiempo }) {
  try {
    const { gestures, landmarks } = reconocedor.recognizeForVideo(imagen, tiempo)
    const mejor = gestures[0]?.[0]
    self.postMessage({
      tipo: 'resultado',
      gesto: mejor?.categoryName ?? null,
      confianza: mejor?.score ?? 0,
      puntos: landmarks[0]?.map(({ x, y }) => ({ x, y })) ?? null,
    })
  } finally {
    imagen.close()
  }
}

self.onmessage = async ({ data }) => {
  try {
    if (data.tipo === 'cargar') await cargar()
    else reconocer(data)
  } catch (error) {
    self.postMessage({ tipo: 'error', mensaje: String(error?.message ?? error) })
  }
}
