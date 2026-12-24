import { onBeforeUnmount, onMounted } from 'vue'

const INSTANTE_QUIETO = 1.2 // s: un cuadro representativo

/**
 * Llama a `dibujar(segundos)` en cada cuadro mientras el elemento está a la vista. Con movimiento
 * reducido dibuja una sola vez.
 *
 * @param {import('vue').Ref<Element>} elemento
 * @param {(segundos: number) => void} dibujar
 */
export function useAnimacion(elemento, dibujar) {
  let cuadro = null
  let observador = null

  function avanzar(ms) {
    dibujar(ms / 1000)
    cuadro = requestAnimationFrame(avanzar)
  }

  onMounted(() => {
    dibujar(INSTANTE_QUIETO)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    observador = new IntersectionObserver(([{ isIntersecting }]) => {
      cancelAnimationFrame(cuadro)
      if (isIntersecting) cuadro = requestAnimationFrame(avanzar)
    })
    observador.observe(elemento.value)
  })

  onBeforeUnmount(() => {
    observador?.disconnect()
    cancelAnimationFrame(cuadro)
  })
}
