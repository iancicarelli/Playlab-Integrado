import { statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { medir, PESO_MODELO, PESO_WASM } from './descarga'

const RAIZ = new URL('../../../', import.meta.url)
const peso = (ruta) => statSync(new URL(ruta, RAIZ)).size

describe('descarga de los gestos', () => {
  it('conoce el tamaño de los archivos', () => {
    const wasm = 'node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_module_internal.wasm'
    expect(PESO_WASM).toBe(peso(wasm))
    expect(PESO_MODELO).toBe(peso('src/controles/gestos/gesture_recognizer.task'))
  })

  it('cuenta los bytes sin alterar la respuesta', async () => {
    let recibidos = 0
    const original = new Response('hola', { headers: { 'Content-Type': 'application/wasm' } })
    const medida = medir(original, (bytes) => (recibidos += bytes))
    expect(medida.headers.get('Content-Type')).toBe('application/wasm')
    expect(await medida.text()).toBe('hola')
    expect(recibidos).toBe(4)
  })

  it('deja pasar los errores sin medirlos', () => {
    const error = new Response('no está', { status: 404 })
    expect(medir(error, () => {})).toBe(error)
  })
})
