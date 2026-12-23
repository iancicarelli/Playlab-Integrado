import { onScopeDispose, ref } from 'vue'
import { guardarMarca, mejorMarca } from './mejoresMarcas'

const CUENTA = 3
const PASO_CUENTA = 800 // ms

/**
 * Etapas de una partida, iguales en todos los juegos:
 *
 *   preparar → cuenta → jugando → resultado → cuenta → …
 *                 ↑        ↓
 *                 └────  pausa   (al reanudar se vuelve a contar)
 *
 * Las llamadas que no corresponden a la etapa actual se ignoran.
 *
 * @param {string} slug
 * @param {object} avisos
 * @param {() => void} avisos.alReiniciar - preparar el tablero de una partida nueva
 * @param {() => void} avisos.alJugar - terminó la cuenta: el juego corre
 * @param {() => void} avisos.alDetener - el juego deja de correr, por pausa o por fin
 * @param {(puntaje: number) => void} avisos.alTerminar
 */
export function usePartida(slug, { alReiniciar, alJugar, alDetener, alTerminar }) {
  const etapa = ref('preparar')
  const cuenta = ref(0)
  const puntaje = ref(0)
  const mejor = ref(mejorMarca(slug))
  const esRecord = ref(false)
  let temporizador = null

  function contar() {
    clearInterval(temporizador)
    etapa.value = 'cuenta'
    cuenta.value = CUENTA
    temporizador = setInterval(() => {
      cuenta.value--
      if (cuenta.value > 0) return
      clearInterval(temporizador)
      etapa.value = 'jugando'
      alJugar()
    }, PASO_CUENTA)
  }

  function comenzar() {
    if (!['preparar', 'resultado'].includes(etapa.value)) return
    puntaje.value = 0
    esRecord.value = false
    alReiniciar()
    contar()
  }

  function pausar() {
    if (!['cuenta', 'jugando'].includes(etapa.value)) return
    clearInterval(temporizador)
    const corria = etapa.value === 'jugando'
    etapa.value = 'pausa'
    if (corria) alDetener()
  }

  function reanudar() {
    if (etapa.value === 'pausa') contar()
  }

  function puntuar(total) {
    if (etapa.value === 'jugando') puntaje.value = total
  }

  function terminar() {
    if (etapa.value !== 'jugando') return
    etapa.value = 'resultado'
    alDetener()
    if (puntaje.value > mejor.value) {
      mejor.value = puntaje.value
      esRecord.value = true
      guardarMarca(slug, puntaje.value)
    }
    alTerminar(puntaje.value)
  }

  onScopeDispose(() => clearInterval(temporizador))

  return { etapa, cuenta, puntaje, mejor, esRecord, comenzar, pausar, reanudar, puntuar, terminar }
}
