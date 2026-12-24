import { P } from './paleta'
import { azar, sprite } from './pincel'

/*
 * UFO Evader: espacio profundo. Todo a 384×256, la mitad de las medidas de `Vuelo.js`.
 */
const ANCHO = 384
const ALTO = 256

function espacio() {
  return sprite(
    ANCHO,
    ALTO,
    (p) => {
      p.r(0, 0, ANCHO, ALTO, 'noche0')
      // Nebulosa: solo trama, más densa hacia el centro de la franja
      for (let x = 0; x < ANCHO; x += 2) {
        const centro = 70 + 34 * Math.sin(x / 61) + 12 * Math.sin(x / 23)
        for (let y = 0; y < ALTO; y += 2) {
          const lejos = Math.abs(y - centro)
          const cada = lejos < 14 ? 2 : lejos < 30 ? 4 : lejos < 46 ? 8 : 0
          if (cada && (x / 2 + (y / 2) * 3) % cada === 0) {
            p.r(x, y, 2, 1, lejos < 14 ? 'noche2' : 'noche1')
          }
        }
      }
      planeta(p, 300, 208, 74)
    },
    null,
  )
}

function planeta(p, cx, cy, radio) {
  p.c(cx, cy, radio, 'azul0')
  p.c(cx - 5, cy - 5, radio - 6, 'azul1')
  // Bandas de nubes, recortadas por el disco
  const bandas = [
    [-46, 3, 'azul2'],
    [-38, 2, 'azul0'],
    [-20, 6, 'azul2'],
    [-12, 1, 'cian'],
    [4, 4, 'azul0'],
    [18, 5, 'azul2'],
    [34, 3, 'azul0'],
  ]
  for (const [dy, alto, color] of bandas) {
    for (let i = 0; i < alto; i++) {
      const m = Math.floor(Math.sqrt((radio - 6) ** 2 - (dy + i) ** 2))
      const corte = Math.round(6 * Math.sin((dy + i) * 0.8))
      p.r(cx - 5 - m, cy - 5 + dy + i, 2 * m - 14 + corte, 1, color)
    }
  }
  // Anillo, por delante y por detrás
  for (let x = -112; x <= 112; x++) {
    const y = Math.round(22 * Math.sqrt(1 - (x / 113) ** 2))
    p.r(cx + x, cy + y - Math.round(x * 0.16), 1, 3, 'lavanda')
    p.r(cx + x, cy + y - Math.round(x * 0.16) + 3, 1, 1, 'lila')
    if (Math.abs(x) > radio - 4) p.r(cx + x, cy - y - Math.round(x * 0.16), 1, 2, 'lila')
  }
}

/** Tres capas: 0 la más lejana. */
function estrellas(capa) {
  const { semilla, cantidad, colores } = [
    { semilla: 5, cantidad: 70, colores: ['noche3', 'lila'] },
    { semilla: 17, cantidad: 34, colores: ['lavanda', 'lila'] },
    { semilla: 29, cantidad: 12, colores: ['hueso', 'cian'] },
  ][capa]
  return sprite(
    ANCHO,
    ALTO,
    (p) => {
      const a = azar(semilla)
      for (let i = 0; i < cantidad; i++) {
        const [x, y] = [2 + Math.floor(a() * (ANCHO - 4)), 2 + Math.floor(a() * (ALTO - 4))]
        const color = colores[i % 2]
        p.r(x, y, 1, 1, color)
        if (capa === 2 && i % 3 === 0) {
          p.r(x - 1, y, 3, 1, color)
          p.r(x, y - 1, 1, 3, color)
        }
      }
    },
    null,
  )
}

/** Nave de 38×28. Cuadros: 0 y 1 alternan las luces, 2 golpeada. */
function ovni(cuadro) {
  const golpeado = cuadro === 2
  return sprite(38, 28, (p) => {
    // Cúpula con su piloto
    p.o(10, 1, 18, 15, golpeado ? 'gris1' : 'azul2', 5)
    p.o(12, 3, 14, 12, golpeado ? 'gris0' : 'azul1', 4)
    p.o(14, 6, 10, 9, 'verde3', 3)
    p.r(15, 12, 8, 3, 'verde2')
    if (golpeado) {
      for (const x of [15, 20]) {
        for (let i = 0; i < 3; i++) {
          p.r(x + i, 8 + i, 1, 1, 'noche0')
          p.r(x + 2 - i, 8 + i, 1, 1, 'noche0')
        }
      }
      ;[
        [20, 1],
        [21, 2],
        [20, 3],
        [22, 4],
        [23, 5],
      ].forEach(([x, y]) => p.r(x, y, 1, 1, 'hueso'))
    } else {
      p.r(15, 8, 3, 4, 'noche0')
      p.r(20, 8, 3, 4, 'noche0')
      p.r(16, 8, 1, 1, 'blanco')
      p.r(21, 8, 1, 1, 'blanco')
      p.r(13, 3, 5, 1, 'cian')
      p.r(12, 4, 1, 4, 'cian')
    }
    // Plato
    p.o(1, 13, 36, 9, 'gris1', 4)
    p.o(2, 13, 34, 5, 'gris2', 3)
    p.r(7, 13, 20, 1, 'blanco')
    p.r(5, 20, 28, 2, 'gris0')
    for (let i = 0; i < 5; i++) {
      const encendida = !golpeado && i % 2 === cuadro
      p.r(5 + i * 6, 17, 4, 2, encendida ? 'amarillo' : golpeado ? 'gris0' : 'rojo2')
    }
    // Propulsor
    p.o(12, 22, 14, 4, 'gris1')
    p.r(12, 24, 14, 1, 'gris0')
    if (golpeado) p.r(28, 14, 5, 4, 'rojo1')
  })
}

/** Fuego del propulsor, 14×11: dos cuadros. */
const llama = (cuadro) =>
  sprite(
    14,
    11,
    (p) => {
      const largo = cuadro ? 10 : 7
      for (let y = 0; y < largo; y++) {
        const m = Math.round(6 * (1 - y / largo))
        p.r(7 - m, y, 2 * m || 1, 1, 'naranja')
        const n = Math.round(4 * (1 - y / (largo * 0.7)))
        if (n > 0) p.r(7 - n, y, 2 * n, 1, 'amarillo')
      }
    },
    null,
  )

const ROCAS = [
  { luz: 'gris2', medio: 'gris1', sombra: 'gris0', brillo: 'hueso' },
  { luz: 'cafe2', medio: 'cafe1', sombra: 'cafe0', brillo: 'arena' },
]
const CUADROS_DE_GIRO = 12

/**
 * Asteroide de cualquier radio. Al girar se mueven sus cráteres y su borde, pero no la luz.
 * @param {number} radio
 * @param {0|1} tipo - gris con cráteres, o pardo con grietas
 * @param {number} cuadro - de 0 a `CUADROS_DE_GIRO` - 1
 */
function asteroide(radio, tipo, cuadro) {
  const centro = radio + 2
  const giro = (cuadro / CUADROS_DE_GIRO) * Math.PI * 2
  const { luz, medio, sombra, brillo } = ROCAS[tipo]
  return sprite(centro * 2, centro * 2, (p, g) => {
    const borde = (angulo) => {
      const a = angulo - giro
      return radio * (0.93 + 0.05 * Math.sin(a * 3 + tipo) + 0.04 * Math.sin(a * 5 + 2 * tipo))
    }
    const dentro = (dx, dy) => Math.hypot(dx, dy) <= borde(Math.atan2(dy, dx))
    for (let dy = -radio; dy <= radio; dy++) {
      for (let dx = -radio; dx <= radio; dx++) {
        if (!dentro(dx, dy)) continue
        // La trama une los tonos sin degradado
        const nivel = (dx + dy) / radio + ((dx + dy) % 2 ? 0.12 : -0.12)
        g.fillStyle = P[nivel < -0.55 ? luz : nivel < 0.6 ? medio : sombra]
        g.fillRect(centro + dx, centro + dy, 1, 1)
      }
    }
    p.r(centro - radio * 0.55, centro - radio * 0.6, Math.max(2, radio / 6), 1, brillo)

    const marcas = [
      [0.5, 0.3, 0.24],
      [0.45, 2.3, 0.18],
      [0.62, 4.1, 0.2],
      [0.1, 5, 0.13],
    ]
    for (const [distancia, angulo, tamano] of marcas) {
      const x = Math.round(centro + Math.cos(angulo + giro) * distancia * radio)
      const y = Math.round(centro + Math.sin(angulo + giro) * distancia * radio)
      const r = Math.max(1, Math.round(tamano * radio))
      if (tipo === 0) {
        p.c(x + 1, y + 1, r, luz)
        p.c(x, y, r, sombra)
      } else {
        for (let i = -r; i <= r; i++) {
          const quiebre = Math.abs(i) % 4 < 2 ? 0 : 1
          p.r(x + Math.cos(giro) * i, y + Math.sin(giro) * i + quiebre, 2, 1, sombra)
          p.r(x + Math.cos(giro) * i, y + Math.sin(giro) * i + quiebre + 1, 1, 1, luz)
        }
      }
    }
  })
}

export const ARTE_UFO = { espacio, estrellas, ovni, llama, asteroide, CUADROS_DE_GIRO }
