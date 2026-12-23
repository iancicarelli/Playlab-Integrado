import { onScopeDispose, ref, shallowRef } from 'vue'

/**
 * Usa un control de `src/controles/` en un componente y garantiza su apagado: al desmontarlo o al
 * cambiar de control se cierran la cámara y el micrófono.
 *
 *   const { control, estado, error, usar, reintentar } = useControl()
 *   usar(new ControlGestos({ palma: 'arriba' }))
 */
export function useControl() {
  const control = shallowRef(null)
  const estado = ref('detenido')
  const error = shallowRef(null)

  function detener() {
    control.value?.detener()
    control.value = null
    estado.value = 'detenido'
    error.value = null
  }

  function usar(nuevo) {
    detener()
    control.value = nuevo
    nuevo.alCambiarEstado((nuevoEstado, nuevoError) => {
      estado.value = nuevoEstado
      error.value = nuevoError
    })
    nuevo.iniciar()
  }

  const reintentar = () => control.value?.iniciar()

  onScopeDispose(detener)

  return { control, estado, error, usar, reintentar, detener }
}
