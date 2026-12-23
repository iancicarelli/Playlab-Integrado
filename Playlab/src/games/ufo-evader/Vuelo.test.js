import { describe, expect, it } from 'vitest'
import Vuelo, { ALTO, EMPUJE, GRAVEDAD, OVNI, VELOCIDAD_MAXIMA } from './Vuelo'

function azarFijo(semilla) {
  return () => {
    semilla = (semilla * 16807) % 2147483647
    return semilla / 2147483647
  }
}

describe('Vuelo', () => {
  it('flota sin asteroides hasta el primer impulso', () => {
    const vuelo = new Vuelo()
    vuelo.avanzar(10_000)
    expect(vuelo).toMatchObject({ y: ALTO / 2, chocado: false, asteroides: [] })
  })

  it('sube mientras se impulsa y cae al soltar', () => {
    const vuelo = new Vuelo()
    vuelo.impulsar(true)
    vuelo.avanzar(400)
    const arriba = vuelo.y
    expect(arriba).toBeLessThan(ALTO / 2)

    vuelo.impulsar(false)
    vuelo.avanzar(900)
    expect(vuelo.y).toBeGreaterThan(arriba)
  })

  it.each([
    ['techo', true],
    ['suelo', false],
  ])('termina al tocar el %s', (_, impulsando) => {
    const vuelo = new Vuelo(() => 0.5)
    vuelo.impulsar(true)
    vuelo.impulsar(impulsando)
    vuelo.avanzar(2000)
    expect(vuelo.chocado).toBe(true)
  })

  it('termina al tocar un asteroide', () => {
    const vuelo = new Vuelo()
    vuelo.asteroides = [
      { x: OVNI.x + 60, y: ALTO / 2, radio: 40, velocidad: 300, giro: 0, superado: false },
    ]
    vuelo.impulsar(true)
    vuelo.avanzar(100)
    expect(vuelo.chocado).toBe(true)
  })

  it('los asteroides crecen, aceleran y se juntan hasta los 25 puntos', () => {
    const medir = (puntos) => {
      const vuelo = new Vuelo(() => 0.5)
      vuelo.puntos = puntos
      vuelo.impulsar(true)
      vuelo.avanzar(500)
      return vuelo.asteroides[0]
    }
    const [facil, media, maxima, despues] = [0, 12, 25, 60].map(medir)
    expect(media.radio).toBeGreaterThan(facil.radio)
    expect(maxima.velocidad).toBeGreaterThan(media.velocidad)
    expect(despues.velocidad).toBe(maxima.velocidad)
  })

  // Sus órdenes llegan 200 ms tarde, como con la cámara, pero anticipa el movimiento como una persona
  it.each([1, 2, 3, 4, 5, 6])('se puede superar la dificultad máxima (azar %i)', (semilla) => {
    const vuelo = new Vuelo(azarFijo(semilla * 77))
    const pendientes = []
    let anterior = vuelo.y
    vuelo.impulsar(true)
    for (let ms = 0; ms < 90_000 && !vuelo.chocado; ms += 16) {
      pendientes.push(dondeQuedara(vuelo, anterior, pendientes) > elegirAltura(vuelo))
      anterior = vuelo.y
      if (pendientes.length > 12) vuelo.impulsar(pendientes.shift())
      vuelo.avanzar(16)
    }
    expect(vuelo.puntos).toBeGreaterThan(40)
  })
})

/** Altura en que se detendría la nave tras las órdenes que todavía no llegan. */
function dondeQuedara({ y }, anterior, pendientes) {
  const s = 0.016
  let vy = (y - anterior) / s
  for (const impulso of pendientes) {
    vy += (GRAVEDAD - (impulso ? EMPUJE : 0)) * s
    vy = Math.max(-VELOCIDAD_MAXIMA, Math.min(VELOCIDAD_MAXIMA, vy))
    y += vy * s
  }
  return y + (vy * Math.abs(vy)) / (2 * (vy > 0 ? EMPUJE - GRAVEDAD : GRAVEDAD))
}

/** Pasa por el lado del asteroide que le queda más cerca. */
function elegirAltura({ y, asteroides }) {
  const siguiente = asteroides.find((a) => !a.superado)
  if (!siguiente) return ALTO / 2
  const margen = siguiente.radio + OVNI.radio + 30
  const [cerca] = [siguiente.y - margen, siguiente.y + margen]
    .filter((paso) => paso > 50 && paso < ALTO - 50)
    .sort((a, b) => Math.abs(a - y) - Math.abs(b - y))
  return cerca
}
