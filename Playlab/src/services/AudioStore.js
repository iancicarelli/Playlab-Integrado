import { ref, watch } from 'vue'

/*
 * Único manejo de sonido del sitio: música en bucle y efectos, con un volumen y un silencio comunes
 * que se recuerdan entre visitas. Está fuera de la carpeta de los juegos porque main.js lo usa y se
 * descarga con la portada.
 */
const STORAGE_KEY = 'playlab-audio'

function readPreferences() {
  try {
    const { volume, muted } = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
    const valid = Number.isFinite(volume) && volume >= 0 && volume <= 100
    return { volume: valid ? volume : 80, muted: muted === true }
  } catch {
    return { volume: 80, muted: false } // almacenamiento bloqueado o dañado
  }
}

const preferences = readPreferences()
const volume = ref(preferences.volume)
const muted = ref(preferences.muted)

// --- Música ---
let audio = null
let currentTrack = null
let trackVolume = 1

// --- Efectos ---
let context = null
let effectsGain = null
const effects = new Map() // url -> promesa del sonido decodificado

function applyPreferences() {
  const level = volume.value / 100
  if (audio) {
    audio.volume = level * trackVolume
    audio.muted = muted.value // iOS ignora `volume`, pero respeta `muted`
  }
  if (effectsGain) effectsGain.gain.value = muted.value ? 0 : level
}

watch([volume, muted], ([newVolume, isMuted], [oldVolume]) => {
  // Mover el volumen estando en silencio indica que se quiere oír
  if (newVolume !== oldVolume && isMuted) muted.value = false
  applyPreferences()
  try {
    const saved = { volume: volume.value, muted: muted.value }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Sin almacenamiento, la preferencia dura hasta cerrar la página
  }
})

const startMusic = async () => {
  if (!audio?.paused || !currentTrack) return
  try {
    await audio.play()
  } catch (error) {
    if (error.name === 'AbortError') return // se pausó antes de empezar a sonar
    console.warn(
      'No se pudo reproducir la música. El usuario debe interactuar con la página.',
      error,
    )
  }
}

/**
 * Reproduce la música indicada en bucle. Si ya está sonando, no la reinicia.
 * @param {string} [track] - URL de la música. Sin valor, la detiene.
 * @param {number} [level] - volumen propio de la pista, de 0 a 1
 */
const playMusic = (track, level = 1) => {
  if (!track) {
    audio?.pause()
    currentTrack = null
    return
  }

  if (!audio) {
    audio = new Audio()
    audio.loop = true
  }

  if (track !== currentTrack) {
    audio.src = track
    currentTrack = track
  }
  trackVolume = level
  applyPreferences()

  return startMusic()
}

/** Detiene la música sin perder el punto en que iba: `playMusic()` la continúa. */
const pauseMusic = () => audio?.pause()

function getContext() {
  if (!context) {
    context = new AudioContext()
    effectsGain = context.createGain()
    effectsGain.connect(context.destination)
    applyPreferences()
  }
  return context
}

/** Habilita los efectos. Safari exige llamarla dentro de un clic o toque. */
const unlockAudio = () => {
  getContext()
    .resume()
    .catch(() => {})
}

const loadEffect = (url) => {
  if (!effects.has(url)) {
    const sound = fetch(url)
      .then((response) => response.arrayBuffer())
      .then((data) => getContext().decodeAudioData(data))
      .catch((error) => {
        console.warn('No se pudo cargar un efecto de sonido:', url, error)
        effects.delete(url)
        return null
      })
    effects.set(url, sound)
  }
  return effects.get(url)
}

/** @param {number} [level] - volumen propio del efecto, de 0 a 1 */
const playEffect = async (url, level = 1) => {
  const buffer = await loadEffect(url)
  if (!buffer || muted.value) return
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = buffer
  gain.gain.value = level
  source.connect(gain).connect(effectsGain)
  source.start()
}

/**
 * @param {number} frequency - Hz
 * @param {number} duration - ms
 */
const playTone = (frequency, duration, level = 0.3) => {
  if (muted.value) return
  const start = getContext().currentTime
  const end = start + duration / 1000
  const tone = context.createOscillator()
  const gain = context.createGain()
  tone.type = 'triangle'
  tone.frequency.value = frequency
  // Entrada y salida graduales: un corte seco suena como un chasquido
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(level, start + 0.02)
  gain.gain.setValueAtTime(level, Math.max(start + 0.02, end - 0.08))
  gain.gain.linearRampToValueAtTime(0, end)
  tone.connect(gain).connect(effectsGain)
  tone.start(start)
  tone.stop(end)
}

export function useAudioStore() {
  return {
    volume,
    muted,
    playMusic,
    pauseMusic,
    unlockAudio,
    loadEffect,
    playEffect,
    playTone,
  }
}
