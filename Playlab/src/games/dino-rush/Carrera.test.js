import { describe, expect, it } from 'vitest'
import Carrera, { DINO } from './Carrera'

/** Azar repetible, para que una falla se pueda reproducir. */
function azarFijo(semilla) {
  return () => {
    semilla = (semilla * 16807) % 2147483647
    return semilla / 2147483647
  }
}

describe('Carrera', () => {
  it('salta una vez y vuelve al suelo', () => {
    const carrera = new Carrera()
    carrera.saltar()
    carrera.avanzar(300)
    expect(carrera.altura).toBeGreaterThan(100)
    carrera.avanzar(450)
    expect(carrera.altura).toBe(0)
  })

  it('no salta en el aire, pero recuerda un salto pedido justo antes de caer', () => {
    const carrera = new Carrera()
    carrera.saltar()
    carrera.avanzar(300)
    carrera.saltar() // muy pronto: se descarta
    carrera.avanzar(450)
    expect(carrera.enElAire).toBe(false)

    carrera.saltar()
    carrera.avanzar(660)
    carrera.saltar()
    carrera.avanzar(100)
    expect(carrera.enElAire).toBe(true)
  })

  it('choca con el primer cactus si no salta, y ahí se detiene', () => {
    const carrera = new Carrera(() => 0.5)
    carrera.avanzar(10_000)
    expect(carrera.chocado).toBe(true)
    expect(carrera.puntos).toBe(0)

    const { x } = carrera.obstaculos[0]
    carrera.avanzar(1000)
    expect(carrera.obstaculos[0].x).toBe(x)
  })

  it('da lo mismo con cuadros rápidos que lentos', () => {
    const [rapida, lenta] = [16, 100].map((cuadro) => {
      const carrera = new Carrera(() => 0.5)
      let ms = 0
      while (!carrera.chocado) {
        carrera.avanzar(cuadro)
        ms += cuadro
      }
      return ms
    })
    expect(Math.abs(rapida - lenta)).toBeLessThanOrEqual(100)
  })

  it('se vuelve más rápida hasta un máximo', () => {
    const carrera = new Carrera()
    const inicial = carrera.velocidad
    for (let i = 0; i < 200; i++) {
      carrera.obstaculos = []
      carrera.avanzar(1000 / 2)
    }
    expect(carrera.velocidad).toBeGreaterThan(inicial * 2)
    expect(carrera.velocidad).toBe(620)
  })

  // El jugador salta con hasta 150 ms de error, como alguien que usa gestos o voz
  it.each([1, 2, 3, 4, 5])('se puede jugar tres minutos (azar %i)', (semilla) => {
    const carrera = new Carrera(azarFijo(semilla))
    const error = azarFijo(semilla + 100)
    let anticipo = 0.2
    for (let ms = 0; ms < 180_000; ms += 16) {
      const cactus = carrera.obstaculos.find((o) => !o.superado)
      const distancia = cactus ? cactus.x - (DINO.x + DINO.ancho) : Infinity
      if (!carrera.enElAire && distancia < carrera.velocidad * anticipo) {
        carrera.saltar()
        anticipo = 0.05 + error() * 0.15
      }
      carrera.avanzar(16)
    }
    expect(carrera.chocado).toBe(false)
    expect(carrera.puntos).toBeGreaterThan(80)
  })
})
