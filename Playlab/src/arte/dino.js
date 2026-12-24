import { azar, sprite } from './pincel'

/*
 * Dino Rush: desierto volcánico al atardecer. Todo a 384×256, la mitad de las medidas de `Carrera.js`.
 */
const ANCHO = 384
const ALTO = 256

// 46×36. Cuadros: 0 y 1 corren, 2 salta, 3 choca. Los pies quedan en y = 34.
const dino = (n) =>
  sprite(46, 36, (p) => {
    // cola
    ;[
      [1, 13, 4, 2],
      [3, 14, 5, 3],
      [6, 15, 5, 5],
      [9, 16, 6, 7],
    ].forEach((a) => p.r(...a, 'verde2'))
    // cuerpo y cuello
    p.o(12, 14, 19, 14, 'verde2', 3)
    p.o(21, 7, 11, 16, 'verde2', 1)
    p.o(14, 14, 15, 5, 'verde3', 1)
    p.r(22, 9, 3, 9, 'verde3')
    // panza
    p.r(26, 17, 5, 8, 'amarillo')
    p.r(21, 25, 8, 2, 'amarillo')
    p.r(26, 24, 4, 2, 'ambar')
    // cabeza
    p.o(22, 2, 21, 12, 'verde2', 2)
    p.r(24, 2, 16, 3, 'verde3')
    p.r(23, 3, 3, 4, 'verde3')
    if (n >= 2) {
      p.r(31, 10, 12, 4, 'rojo0')
      p.r(32, 10, 1, 1, 'blanco')
      p.r(35, 10, 1, 1, 'blanco')
      p.r(38, 10, 1, 1, 'blanco')
      p.r(29, 13, 12, 2, 'verde2')
    } else {
      p.r(32, 11, 10, 1, 'verde0')
      p.r(40, 10, 1, 1, 'blanco')
    }
    p.r(40, 5, 1, 1, 'verde0')
    // ojo
    if (n === 3) {
      ;[
        [28, 5],
        [30, 5],
        [29, 6],
        [28, 7],
        [30, 7],
      ].forEach(([x, y]) => p.r(x, y, 1, 1, 'noche0'))
    } else {
      p.r(28, 4, 4, 4, 'blanco')
      p.r(30, 5, 2, 3, 'noche0')
    }
    // púas
    ;[
      [19, 5],
      [17, 10],
      [13, 12],
      [8, 13],
    ].forEach(([x, y]) => {
      p.r(x, y + 1, 4, 3, 'naranja')
      p.r(x + 1, y, 2, 1, 'ambar')
    })
    // brazo
    p.r(30, 19, 5, 2, 'verde2')
    p.r(34, 20, 1, 2, 'hueso')
    // piernas
    const pierna = (x, largo, c, pie = 6) => {
      p.r(x, 26, 5, largo, c)
      p.r(x, 26 + largo - 2, pie, 2, c)
      p.r(x + pie - 1, 26 + largo - 1, 1, 1, 'hueso')
    }
    if (n === 0) {
      pierna(22, 5, 'verde1')
      pierna(15, 9, 'verde2')
    } else if (n === 1) {
      pierna(15, 5, 'verde1')
      pierna(22, 9, 'verde2')
    } else if (n === 2) {
      pierna(13, 6, 'verde1', 7)
      pierna(22, 7, 'verde2', 7)
    } else {
      pierna(14, 9, 'verde1')
      pierna(22, 9, 'verde2')
    }
  })

/** Cactus de `ancho`×`alto` más su contorno: las reglas los hacen de distintos tamaños. */
function cactus(ancho, alto, variante) {
  return sprite(ancho + 2, alto + 2, (p) => {
    const y = (n) => Math.round((n * alto) / 29)
    const tronco = Math.round(ancho / 2) - 3
    p.o(tronco, 2, 7, alto, 'verde1', 2)
    p.r(tronco + 1, 4, 2, alto - 3, 'verde2')
    p.r(tronco + 2, 5, 1, 9, 'verde3')
    const [izquierdo, derecho] = variante ? [y(9), y(14)] : [y(14), y(8)]
    p.o(2, izquierdo, 4, 9, 'verde1')
    p.r(3, izquierdo + 5, tronco - 2, 4, 'verde1')
    p.r(3, izquierdo + 1, 1, 6, 'verde2')
    const x = ancho - 4
    p.o(x, derecho, 4, 9, 'verde1')
    p.r(tronco + 6, derecho + 5, x - tronco - 3, 4, 'verde1')
    p.r(x + 1, derecho + 1, 1, 6, 'verde2')
    ;[
      [4, 9],
      [4, 16],
      [1, 22],
      [4, 26],
    ].forEach(([dx, dy]) => p.r(tronco + dx, y(dy), 1, 1, 'hueso'))
    p.r(tronco + 2, 1, 3, 2, 'rosa1')
    p.r(tronco + 3, 1, 1, 1, 'amarillo')
  })
}

// Franjas de cielo con trama, en lugar de degradado
function franjasDeCielo(p, w, h, franjas) {
  franjas.forEach(([y, c], i) => {
    const fin = franjas[i + 1]?.[0] ?? h
    p.r(0, y, w, fin - y, c)
    if (!i) return
    for (let f = 1; f <= 6; f++)
      for (let x = 0; x < w; x++) {
        const cada = [2, 2, 4, 4, 8, 8][f - 1]
        if ((x + (f % 2) * (cada / 2)) % cada === 0) p.r(x, y - f, 1, 1, c)
      }
  })
}
const cresta = (x, w, base, partes) =>
  Math.round(partes.reduce((y, [n, a, d]) => y - a * Math.sin((x / w) * Math.PI * 2 * n + d), base))

const cielo = () =>
  sprite(
    ANCHO,
    ALTO,
    (p) => {
      franjasDeCielo(p, ANCHO, ALTO, [
        [0, 'noche2'],
        [26, 'rosa0'],
        [62, 'rosa1'],
        [100, 'rojo2'],
        [132, 'naranja'],
        [162, 'ambar'],
        [188, 'amarillo'],
      ])
      const a = azar(7)
      for (let i = 0; i < 34; i++) p.r(a() * ANCHO, a() * 44, 1, 1, i % 3 ? 'lavanda' : 'hueso')
      p.c(296, 150, 27, 'ambar')
      p.c(296, 150, 24, 'amarillo')
      p.c(292, 146, 15, 'hueso')
      const nube = (x, y, w, c, s) => {
        p.o(x, y, w, 5, c, 2)
        p.o(x + w / 4, y - 4, w / 2, 6, c, 2)
        p.r(x + 4, y + 4, w - 8, 1, s)
      }
      nube(28, 84, 52, 'rosa2', 'rojo2')
      nube(212, 60, 44, 'rosa2', 'rosa0')
      nube(318, 98, 60, 'ambar', 'naranja')
    },
    null,
  )

const volcan = () =>
  sprite(
    ANCHO,
    ALTO,
    (p) => {
      for (let x = 0; x < ANCHO; x++) {
        const y = cresta(x, ANCHO, 176, [
          [2, 9, 1],
          [5, 5, 2],
          [11, 2, 0],
        ])
        p.r(x, y, 1, ALTO - y, 'lila')
        p.r(x, y, 1, 2, 'lavanda')
      }
      const cx = 150
      for (let y = 84; y < 215; y++) {
        const m = Math.round(14 + (y - 84) ** 1.22 * 0.31)
        const t = Math.round(2 * Math.sin(y * 0.7))
        p.r(cx - m, y, 2 * m, 1, 'rojo0')
        p.r(cx - m, y, Math.round(m * 0.55) + t, 1, 'rosa0')
        p.r(cx + Math.round(m * 0.35) + t, y, m - Math.round(m * 0.35) - t, 1, 'noche2')
      }
      p.r(cx - 14, 82, 28, 3, 'naranja')
      p.r(cx - 10, 81, 20, 2, 'amarillo')
      // ríos de lava
      const rio = (x, largo, w, s) => {
        for (let i = 0; i < largo; i++) {
          const q = Math.round(x + s * i + 3 * Math.sin(i * 0.13))
          p.r(q, 84 + i, w + 2, 1, 'rojo2')
          p.r(q + 1, 84 + i, w, 1, i % 9 < 5 ? 'amarillo' : 'ambar')
        }
      }
      rio(cx - 9, 82, 3, -0.22)
      rio(cx + 1, 118, 4, 0.05)
      rio(cx + 8, 52, 2, 0.34)
    },
    null,
  )

const lomas = () =>
  sprite(
    ANCHO,
    ALTO,
    (p) => {
      for (let x = 0; x < ANCHO; x++) {
        const y = cresta(x, ANCHO, 198, [
          [1, 5, 0],
          [3, 6, 1],
          [7, 3, 2],
        ])
        p.r(x, y, 1, ALTO - y, 'rojo1')
        p.r(x, y, 1, 2, 'rojo2')
        p.r(x, y + 12, 1, ALTO, 'rojo0')
      }
    },
    null,
  )

const palmeras = () =>
  sprite(
    ANCHO,
    ALTO,
    (p) => {
      for (let x = 0; x < ANCHO; x++) {
        const y = cresta(x, ANCHO, 216, [
          [2, 3, 0],
          [5, 2, 1],
        ])
        p.r(x, y, 1, ALTO - y, 'cafe0')
      }
      const palmera = (x, h) => {
        for (let i = 0; i < h; i++)
          p.r(x + Math.round(3 * Math.sin(i / 14)), 218 - i, 3, 1, 'cafe0')
        const y = 218 - h,
          q = x + Math.round(3 * Math.sin(h / 14))
        ;[-1, 1].forEach((s) => {
          for (let i = 0; i < 15; i++) {
            p.r(q + 1 + s * i, y + Math.round(i * i * 0.05) - 2, 2, 3, 'cafe0')
            p.r(q + 1 + s * i * 0.8, y - 4 + Math.round((i - 6) ** 2 * 0.08), 2, 2, 'cafe0')
          }
        })
      }
      palmera(36, 46)
      palmera(58, 32)
      palmera(262, 40)
      palmera(338, 52)
      // costillas de un fósil
      for (let i = 0; i < 5; i++) {
        p.r(186 + i * 7, 202 + Math.abs(i - 2), 2, 16, 'cafe1')
        p.r(188 + i * 7, 201 + Math.abs(i - 2), 3, 2, 'cafe1')
      }
    },
    null,
  )

const suelo = () =>
  sprite(
    ANCHO,
    30,
    (p) => {
      p.r(0, 0, ANCHO, 30, 'cafe1')
      p.r(0, 0, ANCHO, 2, 'ambar')
      p.r(0, 2, ANCHO, 3, 'cafe2')
      p.r(0, 19, ANCHO, 11, 'cafe0')
      const a = azar(21)
      for (let i = 0; i < 46; i++)
        p.r(a() * ANCHO, 7 + a() * 10, 2 + a() * 7, 1, i % 2 ? 'cafe2' : 'cafe0')
      for (let i = 0; i < 9; i++) {
        const x = 12 + i * 42 + a() * 14
        p.o(Math.round(x), 11, 9, 5, 'cafe2')
        p.r(x + 2, 11, 4, 1, 'arena')
      }
      for (let i = 0; i < 6; i++) {
        const x = 30 + i * 63
        p.r(x, 23, 20, 2, 'rojo2')
        p.r(x + 4, 23, 10, 1, 'amarillo')
      }
      for (let x = 0; x < ANCHO; x += 6) p.r(x + (x % 4), 5, 2, 1, 'cafe2')
    },
    null,
  )

export const ARTE_DINO = { dino, cactus, cielo, volcan, lomas, palmeras, suelo }
