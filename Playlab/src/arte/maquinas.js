import { dibujo } from './dibujos'
import { anchoLetras, letras, perezoso, pincel, sprite } from './pincel'

// ---- Pantallas chicas de las máquinas: 64×46 ------------------------------
const MW = 64,
  MH = 46
const miniDino = perezoso(() =>
  [0, 1].map((n) =>
    sprite(18, 16, (p) => {
      p.r(1, 6, 4, 2, 'verde2')
      p.r(3, 7, 9, 5, 'verde2')
      p.o(8, 1, 9, 6, 'verde2')
      p.r(8, 4, 4, 6, 'verde2')
      p.r(9, 1, 6, 1, 'verde3')
      p.r(10, 8, 2, 3, 'amarillo')
      p.r(11, 3, 2, 2, 'blanco')
      p.r(12, 3, 1, 2, 'noche0')
      p.r(n ? 5 : 4, 12, 2, 3 - n, 'verde2')
      p.r(n ? 9 : 8, 12, 2, 2 + n, 'verde2')
      p.r(5, 5, 2, 2, 'naranja')
    }),
  ),
)
const miniOvni = perezoso(() =>
  sprite(18, 12, (p) => {
    p.o(5, 1, 8, 6, 'azul2', 2)
    p.r(7, 2, 2, 2, 'cian')
    p.o(1, 6, 16, 4, 'gris2', 1)
    p.r(3, 8, 12, 2, 'gris1')
    ;[3, 8, 13].forEach((x) => p.r(x, 7, 2, 1, 'amarillo'))
  }),
)
const roca = perezoso(() =>
  sprite(13, 13, (p) => {
    p.o(1, 1, 11, 11, 'gris1', 3)
    p.o(2, 2, 7, 6, 'gris2', 2)
    p.r(7, 7, 2, 2, 'gris0')
    p.r(4, 4, 2, 2, 'gris1')
  }),
)
const RUTA = (() => {
  const r = []
  for (let x = 0; x < 6; x++) r.push([x, 1])
  for (let y = 2; y < 5; y++) r.push([5, y])
  for (let x = 4; x >= 0; x--) r.push([x, 4])
  for (let y = 3; y > 1; y--) r.push([0, y])
  return r
})()

const MINI = {
  'dino-rush'(p, g, t) {
    p.r(0, 0, MW, MH, 'rosa1')
    p.r(0, 10, MW, 9, 'rojo2')
    p.r(0, 19, MW, 9, 'naranja')
    p.r(0, 28, MW, 10, 'ambar')
    p.c(50, 18, 6, 'amarillo')
    for (let y = 14; y < 38; y++) {
      const m = 4 + Math.round((y - 14) * 0.75)
      p.r(24 - m, y, 2 * m, 1, 'rojo0')
      p.r(24 + (y % 5 > 2 ? 1 : 0), y, 2, 1, 'amarillo')
    }
    p.r(0, 38, MW, 8, 'cafe1')
    p.r(0, 38, MW, 1, 'ambar')
    const k = (t * 34) % 78,
      x = 68 - k,
      s = x < 30 && x > -8 ? Math.sin(((30 - x) / 38) * Math.PI) * 15 : 0
    p.r(x, 29, 4, 10, 'verde1')
    p.r(x - 3, 31, 2, 4, 'verde1')
    p.r(x - 2, 34, 8, 2, 'verde1')
    p.r(x + 5, 30, 2, 5, 'verde1')
    p.r(x + 1, 29, 1, 9, 'verde2')
    g.drawImage(miniDino()[Math.floor(t * 8) % 2], 6, Math.round(24 - s))
    for (let i = 0; i < 6; i++)
      p.r(((((i * 13 - t * 34) % 78) + 78) % 78) - 6, 41 + (i % 2) * 2, 4, 1, 'cafe2')
  },
  'snake-eater'(p, g, t) {
    p.r(0, 0, MW, MH, 'verde0')
    for (let y = 0; y < 6; y++)
      for (let x = 0; x < 8; x++) if ((x + y) % 2) p.r(x * 8, y * 8 - 1, 8, 8, 'verde1')
    const n = Math.floor(t * 5),
      c = (i) => RUTA[(((n - i) % RUTA.length) + RUTA.length) % RUTA.length]
    const [ax, ay] = RUTA[(Math.floor((n + 1) / 8) * 8 + 7) % RUTA.length]
    p.o(ax * 8 + 9, ay * 8, 6, 6, 'rojo2')
    p.r(ax * 8 + 10, ay * 8 + 1, 1, 2, 'rosa2')
    p.r(ax * 8 + 12, ay * 8 - 2, 2, 2, 'verde3')
    for (let i = 5; i >= 0; i--) {
      const [x, y] = c(i)
      p.o(x * 8 + 8, y * 8 - 1, 8, 8, i % 2 ? 'azul1' : 'azul2')
      p.r(x * 8 + 10, y * 8, 4, 1, 'cian')
    }
    const [hx, hy] = c(0)
    p.r(hx * 8 + 10, hy * 8 + 1, 2, 2, 'blanco')
    p.r(hx * 8 + 13, hy * 8 + 1, 2, 2, 'blanco')
    p.r(hx * 8 + 11, hy * 8 + 2, 1, 1, 'noche0')
    p.r(hx * 8 + 14, hy * 8 + 2, 1, 1, 'noche0')
  },
  'ufo-evader'(p, g, t) {
    p.r(0, 0, MW, MH, 'noche0')
    p.c(52, 40, 15, 'azul0')
    p.c(55, 42, 12, 'azul1')
    p.r(42, 37, 14, 1, 'azul2')
    for (let i = 0; i < 16; i++)
      p.r(
        (((i * 23 - t * (6 + (i % 3) * 8)) % 66) + 66) % 66,
        (i * 17) % 45,
        1,
        1,
        i % 3 ? 'lila' : 'hueso',
      )
    const y = 17 + Math.round(Math.sin(t * 1.7) * 10)
    if (Math.sin(t * 1.7 + 1.6) < 0) {
      p.r(13, y + 11, 6, 2, 'ambar')
      p.r(14, y + 13, 4, 2, 'naranja')
    }
    g.drawImage(miniOvni(), 7, y)
    ;[
      [0, 5],
      [40, 28],
    ].forEach(([d, q]) => g.drawImage(roca(), Math.round(66 - ((t * 26 + d) % 82)), q))
  },
  'simon-gesture'(p, g, t) {
    const n = Math.floor(t * 1.1) % 4,
      on = (t * 1.1) % 1 < 0.72
    ;[
      ['rojo1', 'rojo2'],
      ['verde1', 'verde3'],
      ['azul1', 'azul2'],
      ['cafe2', 'amarillo'],
    ].forEach((c, i) => p.r((i % 2) * 32, i > 1 ? 23 : 0, 32, 23, c[i === n && on ? 1 : 0]))
    p.r(31, 0, 2, MH, 'noche0')
    p.r(0, 22, MW, 2, 'noche0')
    p.c(32, 23, 19, 'noche0')
    p.c(32, 23, 17, 'noche2')
    g.drawImage(dibujo(on ? ['indice', 'palma', 'victoria', 'te-quiero'][n] : 'puno'), 16, 5)
  },
}

// ---- Máquina: 92×140, con la pantalla en (14, 28) ---------------------------
export const COLORES = {
  'dino-rush': ['naranja', 'rojo1', 'ambar', 'DINO RUSH'],
  'snake-eater': ['verde2', 'verde0', 'verde3', 'SNAKE EATER'],
  'ufo-evader': ['azul1', 'azul0', 'cian', 'UFO EVADER'],
  'simon-gesture': ['ambar', 'cafe1', 'amarillo', 'SIMON GESTURE'],
}
const maquinas = Object.fromEntries(
  Object.entries(COLORES).map(([slug, [c, osc, luz, nombre]]) => [
    slug,
    perezoso(() =>
      sprite(92, 140, (p) => {
        // costados y cuerpo
        p.o(3, 2, 86, 134, osc, 2)
        p.r(3, 80, 86, 56, osc)
        p.r(5, 4, 5, 130, c)
        p.r(82, 4, 5, 130, c)
        p.r(5, 4, 1, 130, luz)
        // marquesina iluminada
        p.r(10, 4, 72, 17, 'noche0')
        p.r(11, 5, 70, 15, luz)
        p.r(11, 17, 70, 3, c)
        p.r(11, 5, 70, 1, 'blanco')
        letras(p, nombre, Math.round(46 - anchoLetras(nombre) / 2), 9, 'noche0')
        // marco de la pantalla
        p.r(10, 21, 72, 58, 'noche1')
        p.r(12, 26, 68, 50, 'noche0')
        p.r(10, 21, 72, 2, 'noche3')
        // tablero inclinado: una cámara y la palma, sin palanca
        p.r(4, 80, 84, 3, luz)
        p.r(2, 83, 88, 12, c)
        p.r(2, 95, 88, 4, osc)
        p.o(16, 85, 12, 8, 'noche0', 2)
        p.o(19, 86, 6, 6, 'azul1', 2)
        p.r(20, 87, 2, 2, 'cian')
        p.r(31, 86, 2, 2, 'rojo2')
        p.o(41, 88, 10, 6, 'hueso')
        ;[41, 44, 47, 50].forEach((x) => p.r(x, 84, 2, 5, 'hueso'))
        p.r(38, 88, 3, 3, 'hueso')
        ;['rojo2', 'amarillo', 'azul2'].forEach((q, i) => {
          p.o(60 + i * 8, 86, 6, 6, 'noche0')
          p.o(60 + i * 8, 85, 6, 5, q)
          p.r(62 + i * 8, 86, 2, 1, 'blanco')
        })
        // puerta y base
        p.o(26, 104, 40, 26, 'noche0')
        p.r(28, 106, 36, 22, 'noche1')
        p.r(28, 106, 36, 1, 'noche3')
        ;[33, 49].forEach((x) => {
          p.r(x, 110, 10, 10, 'gris0')
          p.r(x, 110, 10, 1, 'gris1')
          p.r(x + 4, 112, 2, 6, 'rojo2')
        })
        p.r(33, 123, 26, 2, 'gris0')
        p.r(12, 102, 10, 30, c)
        p.r(70, 102, 10, 30, c)
        p.r(14, 104, 6, 26, osc)
        p.r(72, 104, 6, 26, osc)
        p.r(5, 134, 82, 4, 'noche0')
      }),
    ),
  ]),
)

/** Máquina con su pantalla en el segundo `t`. El lienzo mide 92×140. */
export function dibujarMaquina(g, slug, t) {
  g.clearRect(0, 0, 92, 140)
  g.drawImage(maquinas[slug](), 0, 0)
  g.save()
  g.translate(14, 28)
  g.beginPath()
  g.rect(0, 0, MW, MH)
  g.clip()
  MINI[slug](pincel(g), g, t)
  g.restore()
  const p = pincel(g)
  p.r(14, 28, MW, 1, 'noche1')
  p.r(16, 30, 6, 1, 'hueso')
  p.r(16, 30, 1, 4, 'hueso')
}
