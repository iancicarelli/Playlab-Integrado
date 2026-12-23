import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { usePartida } from './usePartida'

let almacen
let avisos
let ambito

beforeEach(() => {
  vi.useFakeTimers()
  almacen = {}
  vi.stubGlobal('localStorage', {
    getItem: (clave) => almacen[clave] ?? null,
    setItem: (clave, valor) => (almacen[clave] = valor),
  })
  avisos = { alReiniciar: vi.fn(), alJugar: vi.fn(), alDetener: vi.fn(), alTerminar: vi.fn() }
  ambito = effectScope()
})
afterEach(() => {
  ambito.stop()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const crear = () => ambito.run(() => usePartida('snake-eater', avisos))
const esperarCuenta = () => vi.advanceTimersByTime(3000)

function crearJugando() {
  const partida = crear()
  partida.comenzar()
  esperarCuenta()
  expect(partida.etapa.value).toBe('jugando')
  return partida
}

describe('usePartida', () => {
  it('cuenta 3, 2, 1 antes de correr', () => {
    const { etapa, cuenta, comenzar } = crear()
    comenzar()
    const vistas = [cuenta.value]
    while (etapa.value === 'cuenta') {
      expect(avisos.alJugar).not.toHaveBeenCalled()
      vi.advanceTimersByTime(800)
      vistas.push(cuenta.value)
    }

    expect(vistas).toEqual([3, 2, 1, 0])
    expect(avisos.alReiniciar).toHaveBeenCalledOnce()
    expect(avisos.alJugar).toHaveBeenCalledOnce()
  })

  it('la pausa detiene el juego y al reanudar vuelve a contar, sin reiniciar', () => {
    const { etapa, pausar, reanudar, puntuar, puntaje } = crearJugando()
    puntuar(300)
    pausar()
    expect(etapa.value).toBe('pausa')
    expect(avisos.alDetener).toHaveBeenCalledOnce()

    reanudar()
    expect(etapa.value).toBe('cuenta')
    esperarCuenta()
    expect(etapa.value).toBe('jugando')
    expect(puntaje.value).toBe(300)
    expect(avisos.alReiniciar).toHaveBeenCalledOnce()
  })

  it('pausar durante la cuenta la cancela', () => {
    const { etapa, comenzar, pausar } = crear()
    comenzar()
    pausar()
    esperarCuenta()

    expect(etapa.value).toBe('pausa')
    expect(avisos.alJugar).not.toHaveBeenCalled()
  })

  it('al terminar guarda la marca solo si la supera', () => {
    almacen['playlab-mejores-marcas'] = JSON.stringify({ 'snake-eater': 200, otro: 5 })
    const { mejor, esRecord, comenzar, puntuar, terminar } = crearJugando()
    expect(mejor.value).toBe(200)
    puntuar(200)
    terminar()
    expect(esRecord.value).toBe(false)

    comenzar()
    esperarCuenta()
    puntuar(500)
    terminar()
    expect(esRecord.value).toBe(true)
    expect(mejor.value).toBe(500)
    expect(JSON.parse(almacen['playlab-mejores-marcas'])).toEqual({ 'snake-eater': 500, otro: 5 })
    expect(avisos.alTerminar).toHaveBeenLastCalledWith(500)
  })

  it('una partida nueva parte de cero', () => {
    const { puntaje, comenzar, puntuar, terminar } = crearJugando()
    puntuar(100)
    terminar()
    comenzar()

    expect(puntaje.value).toBe(0)
    expect(avisos.alReiniciar).toHaveBeenCalledTimes(2)
  })

  it('ignora lo que no corresponde a la etapa', () => {
    const { etapa, comenzar, pausar, reanudar, puntuar, terminar, puntaje } = crear()
    pausar()
    reanudar()
    terminar()
    puntuar(100)
    expect(etapa.value).toBe('preparar')
    expect(puntaje.value).toBe(0)

    comenzar()
    esperarCuenta()
    comenzar()
    expect(etapa.value).toBe('jugando')
    terminar()
    terminar()
    expect(avisos.alTerminar).toHaveBeenCalledOnce()
  })

  it('funciona sin almacenamiento', () => {
    vi.stubGlobal('localStorage', undefined)
    const { mejor, puntuar, terminar } = crearJugando()
    puntuar(100)
    terminar()

    expect(mejor.value).toBe(100)
  })

  it('al salir no sigue contando', () => {
    crear().comenzar()
    ambito.stop()
    esperarCuenta()

    expect(avisos.alJugar).not.toHaveBeenCalled()
  })
})
