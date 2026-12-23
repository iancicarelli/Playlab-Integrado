import { ref, watch } from 'vue'

// Fuera de la carpeta de los juegos: main.js lo usa y se descarga con la portada.
const volume = ref(80)

let audio = null
let currentTrack = null

watch(volume, (percentage) => {
  if (audio) audio.volume = percentage / 100
})

const resumeAudio = async () => {
  if (!audio?.paused) return
  try {
    await audio.play()
  } catch (error) {
    console.warn(
      'No se pudo reproducir la música. El usuario debe interactuar con la página.',
      error,
    )
  }
}

/**
 * Reproduce la música indicada en bucle. Si ya está sonando, no la reinicia.
 * @param {string} [track] - URL de la música (`meta.musica` de la ruta). Sin valor, la detiene.
 */
const playMusic = (track) => {
  if (!track) {
    audio?.pause()
    currentTrack = null
    return
  }

  if (!audio) {
    audio = new Audio()
    audio.loop = true
    audio.volume = volume.value / 100
  }

  if (track !== currentTrack) {
    audio.src = track
    currentTrack = track
  }

  return resumeAudio()
}

export function useAudioStore() {
  return { playMusic, resumeAudio, volume }
}
