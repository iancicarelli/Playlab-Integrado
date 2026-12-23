import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

const CLAVE = 'playlab-audio'
let almacen
let musica

/** Carga el módulo de nuevo, como al abrir la página otra vez. */
async function abrirPagina() {
  vi.resetModules()
  const { useAudioStore } = await import('./AudioStore')
  return useAudioStore()
}

beforeEach(() => {
  almacen = {}
  vi.stubGlobal('localStorage', {
    getItem: (clave) => almacen[clave] ?? null,
    setItem: (clave, valor) => (almacen[clave] = valor),
  })
  vi.stubGlobal(
    'Audio',
    class {
      paused = true
      play = vi.fn(async () => void (this.paused = false))
      pause = vi.fn(() => void (this.paused = true))
      constructor() {
        musica = this
      }
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

describe('AudioStore', () => {
  it('recuerda el silencio y el volumen al volver a abrir la página', async () => {
    const antes = await abrirPagina()
    antes.volume.value = 40
    await nextTick()
    antes.muted.value = true
    await nextTick()

    const despues = await abrirPagina()
    expect(despues.volume.value).toBe(40)
    expect(despues.muted.value).toBe(true)
    despues.playMusic('/a.mp3')
    expect(musica.muted).toBe(true)
  })

  it.each([['no es json'], ['{"volume":900}'], ['null']])(
    'usa los valores por defecto si lo guardado no sirve: %s',
    async (guardado) => {
      almacen[CLAVE] = guardado
      const { volume, muted } = await abrirPagina()

      expect(volume.value).toBe(80)
      expect(muted.value).toBe(false)
    },
  )

  it('combina el volumen general con el de la pista', async () => {
    const { volume, playMusic } = await abrirPagina()
    playMusic('/a.mp3', 0.5)
    expect(musica.volume).toBeCloseTo(0.4)

    volume.value = 50
    await nextTick()
    expect(musica.volume).toBeCloseTo(0.25)
  })

  it('mover el volumen o usar el botón de sonido quita el silencio', async () => {
    const { volume, muted, resumeAudio } = await abrirPagina()
    muted.value = true
    await nextTick()
    volume.value = 30
    await nextTick()
    expect(muted.value).toBe(false)

    muted.value = true
    await nextTick()
    resumeAudio()
    expect(muted.value).toBe(false)
  })

  it('pausar conserva la pista; detenerla la vuelve a empezar', async () => {
    const { playMusic, pauseMusic } = await abrirPagina()
    playMusic('/a.mp3')
    musica.src = 'en curso'
    pauseMusic()
    playMusic('/a.mp3')
    expect(musica.src).toBe('en curso')
    expect(musica.paused).toBe(false)

    playMusic()
    expect(musica.paused).toBe(true)
    playMusic('/a.mp3')
    expect(musica.src).toBe('/a.mp3')
  })
})
