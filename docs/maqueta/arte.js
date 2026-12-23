/*
 * Arte de la maqueta 6.1: paleta, dibujos y escenas de Playlab.
 * Todo se dibuja por código en píxeles enteros. Script normal: deja `Arte` en la página.
 */
const Arte = (() => {
  // 32 colores. Ningún dibujo usa otro.
  const P = {
    noche0: '#0d0b1e', noche1: '#1a1633', noche2: '#2b2350', noche3: '#443872',
    lila: '#6f5aa8', lavanda: '#a796d6', hueso: '#f6ecd8', arena: '#d9c3a0',
    rojo0: '#5c1230', rojo1: '#a32036', rojo2: '#e0453f', naranja: '#f5803e',
    ambar: '#ffb648', amarillo: '#ffe27a', verde0: '#0f3b34', verde1: '#1c6b45',
    verde2: '#3fa34d', verde3: '#9bd45a', azul0: '#123060', azul1: '#1f5fae',
    azul2: '#3ba7e0', cian: '#9be8f0', rosa0: '#7a1f5c', rosa1: '#c93b80',
    rosa2: '#ff86a8', cafe0: '#3a1d22', cafe1: '#6e3a2c', cafe2: '#a9663d',
    gris0: '#3a3a4c', gris1: '#6b6c80', gris2: '#aeb2c2', blanco: '#ffffff',
  }

  // ---- Utilidades -------------------------------------------------------
  const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
  const pincel = (g) => ({
    r(x, y, w, h, c) { g.fillStyle = P[c]; g.fillRect(Math.round(x), Math.round(y), w, h) },
    // Rectángulo con esquinas quitadas: la forma redonda básica
    o(x, y, w, h, c, e = 1) {
      g.fillStyle = P[c]
      for (let i = 0; i < h; i++) {
        const q = Math.max(0, e - Math.min(i, h - 1 - i))
        g.fillRect(x + q, y + i, w - 2 * q, 1)
      }
    },
    c(x, y, radio, c) {
      g.fillStyle = P[c]
      for (let i = -radio; i <= radio; i++) {
        const m = Math.round(Math.sqrt(radio * radio + radio - i * i))
        g.fillRect(Math.round(x) - m, Math.round(y) + i, 2 * m + 1, 1)
      }
    },
  })
  // Crea un dibujo y le agrega un contorno oscuro de 1 px
  function sprite(w, h, dibujar, contorno = 'noche0') {
    const s = lienzo(w, h), g = s.getContext('2d')
    dibujar(pincel(g), g)
    if (!contorno) return s
    const d = g.getImageData(0, 0, w, h).data, lleno = (x, y) =>
      x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0
    g.fillStyle = P[contorno]
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (!lleno(x, y) && (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1)))
        g.fillRect(x, y, 1, 1)
    return s
  }
  const azar = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646

  // Letra de 5 px de alto para los rótulos dibujados
  const L = {
    A: '010101111101101', D: '110101101101110', E: '111100110100111', F: '111100110100100',
    G: '011100101101011', I: '111010010010111', K: '101101110101101', M: '1000111011101011000110001',
    N: '10011101111110111001', O: '010101101101010', R: '110101110101101', S: '011100010001110',
    T: '111010010010010', U: '101101101101111', V: '101101101101010', H: '101101111101101', ' ': '0000000000',
  }
  function letras(p, texto, x, y, c) {
    for (const l of texto) {
      const m = L[l], w = m.length / 5
      for (let i = 0; i < m.length; i++) if (m[i] === '1') p.r(x + (i % w), y + Math.floor(i / w), 1, 1, c)
      x += w + 1
    }
  }
  const anchoLetras = (t) => [...t].reduce((n, l) => n + L[l].length / 5 + 1, -1)

  // ---- Guante: siete gestos con una sola construcción ---------------------
  function guante(dedos, pulgar, puno = 'rojo2', punoSombra = 'rojo1') {
    return sprite(32, 36, (p) => {
      const alto = [4, 2, 4, 8]
      p.o(9, 16, 20, 12, 'hueso', 2)
      p.r(25, 17, 3, 9, 'arena'); p.r(12, 26, 14, 2, 'arena')
      dedos.forEach((arriba, i) => {
        const x = 9 + i * 5
        if (arriba) {
          p.o(x, alto[i], 4, 17 - alto[i], 'hueso'); p.r(x + 3, alto[i] + 1, 1, 15 - alto[i], 'arena')
          p.r(x + 1, alto[i] + 1, 1, 3, 'blanco')
        } else {
          p.o(x, 13, 4, 8, 'hueso'); p.r(x + 3, 14, 1, 6, 'arena'); p.r(x, 20, 4, 1, 'gris1')
          p.r(x + 1, 14, 1, 2, 'blanco')
        }
      })
      if (pulgar) {
        p.o(2, 13, 5, 7, 'hueso'); p.o(4, 17, 6, 7, 'hueso'); p.r(3, 14, 1, 3, 'blanco')
        p.r(6, 22, 4, 2, 'arena')
      } else {
        p.o(8, 21, 13, 5, 'gris1'); p.o(8, 20, 13, 5, 'hueso'); p.r(10, 24, 10, 1, 'arena')
      }
      p.r(12, 28, 14, 1, 'gris1')
      p.o(10, 29, 18, 6, puno); p.r(23, 30, 4, 4, punoSombra); p.r(11, 33, 16, 1, punoSombra)
      p.r(12, 30, 5, 1, 'rosa2')
    })
  }
  const pulgarArriba = () => sprite(32, 36, (p) => {
    p.o(11, 4, 6, 14, 'hueso', 2); p.r(15, 6, 1, 10, 'arena'); p.r(12, 6, 1, 4, 'blanco')
    p.o(9, 14, 17, 18, 'hueso', 2)
    for (let i = 0; i < 4; i++) { p.r(17, 18 + i * 4, 9, 1, 'gris1'); p.r(24, 15 + i * 4, 2, 3, 'arena') }
    p.r(10, 29, 9, 2, 'arena')
    p.o(2, 15, 7, 16, 'rojo2'); p.r(3, 28, 5, 2, 'rojo1'); p.r(3, 17, 1, 6, 'rosa2')
  })
  function voltear(s) {
    const v = lienzo(s.width, s.height), g = v.getContext('2d')
    g.translate(0, s.height); g.scale(1, -1); g.drawImage(s, 0, 0)
    return v
  }
  const arriba = pulgarArriba()
  const GESTOS = {
    palma: guante([1, 1, 1, 1], 1), puno: guante([0, 0, 0, 0], 0), indice: guante([1, 0, 0, 0], 0),
    victoria: guante([1, 1, 0, 0], 0), pulgarArriba: arriba, pulgarAbajo: voltear(arriba),
    teQuiero: guante([1, 0, 0, 1], 1),
  }

  // ---- Dino Rush ----------------------------------------------------------
  // 46×36. Cuadros: 0 y 1 corren, 2 salta, 3 choca. Los pies quedan en y = 34.
  const DINO = [0, 1, 2, 3].map((n) => sprite(46, 36, (p) => {
    // cola
    ;[[1, 13, 4, 2], [3, 14, 5, 3], [6, 15, 5, 5], [9, 16, 6, 7]].forEach((a) => p.r(...a, 'verde2'))
    // cuerpo y cuello
    p.o(12, 14, 19, 14, 'verde2', 3); p.o(21, 7, 11, 16, 'verde2', 1)
    p.o(14, 14, 15, 5, 'verde3', 1)
    p.r(22, 9, 3, 9, 'verde3')
    // panza
    p.r(26, 17, 5, 8, 'amarillo'); p.r(21, 25, 8, 2, 'amarillo'); p.r(26, 24, 4, 2, 'ambar')
    // cabeza
    p.o(22, 2, 21, 12, 'verde2', 2); p.r(24, 2, 16, 3, 'verde3'); p.r(23, 3, 3, 4, 'verde3')
    if (n >= 2) {
      p.r(31, 10, 12, 4, 'rojo0'); p.r(32, 10, 1, 1, 'blanco'); p.r(35, 10, 1, 1, 'blanco')
      p.r(38, 10, 1, 1, 'blanco'); p.r(29, 13, 12, 2, 'verde2')
    } else { p.r(32, 11, 10, 1, 'verde0'); p.r(40, 10, 1, 1, 'blanco') }
    p.r(40, 5, 1, 1, 'verde0')
    // ojo
    if (n === 3) { [[28, 5], [30, 5], [29, 6], [28, 7], [30, 7]].forEach(([x, y]) => p.r(x, y, 1, 1, 'noche0')) }
    else { p.r(28, 4, 4, 4, 'blanco'); p.r(30, 5, 2, 3, 'noche0') }
    // púas
    ;[[19, 5], [17, 10], [13, 12], [8, 13]].forEach(([x, y]) => { p.r(x, y + 1, 4, 3, 'naranja'); p.r(x + 1, y, 2, 1, 'ambar') })
    // brazo
    p.r(30, 19, 5, 2, 'verde2'); p.r(34, 20, 1, 2, 'hueso')
    // piernas
    const pierna = (x, largo, c, pie = 6) => { p.r(x, 26, 5, largo, c); p.r(x, 26 + largo - 2, pie, 2, c); p.r(x + pie - 1, 26 + largo - 1, 1, 1, 'hueso') }
    if (n === 0) { pierna(22, 5, 'verde1'); pierna(15, 9, 'verde2') }
    else if (n === 1) { pierna(15, 5, 'verde1'); pierna(22, 9, 'verde2') }
    else if (n === 2) { pierna(13, 6, 'verde1', 7); pierna(22, 7, 'verde2', 7) }
    else { pierna(14, 9, 'verde1'); pierna(22, 9, 'verde2') }
  }))

  // 23×29, igual que el choque actual (46×58 a la mitad)
  const CACTUS = [0, 1].map((n) => sprite(25, 31, (p) => {
    p.o(9, 2, 7, 29, 'verde1', 2); p.r(10, 4, 2, 26, 'verde2'); p.r(11, 5, 1, 9, 'verde3')
    const [a, b] = n ? [9, 14] : [14, 8]
    p.o(2, a, 4, 9, 'verde1'); p.r(3, a + 5, 7, 4, 'verde1'); p.r(3, a + 1, 1, 6, 'verde2')
    p.o(19, b, 4, 9, 'verde1'); p.r(15, b + 5, 7, 4, 'verde1'); p.r(20, b + 1, 1, 6, 'verde2')
    ;[[13, 9], [13, 16], [10, 22], [13, 26]].forEach(([x, y]) => p.r(x, y, 1, 1, 'hueso'))
    p.r(11, 1, 3, 2, 'rosa1'); p.r(12, 1, 1, 1, 'amarillo')
  }))

  const ANCHO = 384, ALTO = 256, SUELO = 226
  // Franjas de cielo con trama, en lugar de degradado
  function cielo(p, w, h, franjas) {
    franjas.forEach(([y, c], i) => {
      const fin = franjas[i + 1]?.[0] ?? h
      p.r(0, y, w, fin - y, c)
      if (!i) return
      for (let f = 1; f <= 6; f++) for (let x = 0; x < w; x++) {
        const cada = [2, 2, 4, 4, 8, 8][f - 1]
        if ((x + (f % 2) * (cada / 2)) % cada === 0) p.r(x, y - f, 1, 1, c)
      }
    })
  }
  const cresta = (x, w, base, partes) =>
    Math.round(partes.reduce((y, [n, a, d]) => y - a * Math.sin((x / w) * Math.PI * 2 * n + d), base))

  const fondoCielo = sprite(ANCHO, ALTO, (p) => {
    cielo(p, ANCHO, ALTO, [[0, 'noche2'], [26, 'rosa0'], [62, 'rosa1'], [100, 'rojo2'], [132, 'naranja'], [162, 'ambar'], [188, 'amarillo']])
    const a = azar(7)
    for (let i = 0; i < 34; i++) p.r(a() * ANCHO, a() * 44, 1, 1, i % 3 ? 'lavanda' : 'hueso')
    p.c(296, 150, 27, 'ambar'); p.c(296, 150, 24, 'amarillo'); p.c(292, 146, 15, 'hueso')
    const nube = (x, y, w, c, s) => { p.o(x, y, w, 5, c, 2); p.o(x + w / 4, y - 4, w / 2, 6, c, 2); p.r(x + 4, y + 4, w - 8, 1, s) }
    nube(28, 84, 52, 'rosa2', 'rojo2'); nube(212, 60, 44, 'rosa2', 'rosa0'); nube(318, 98, 60, 'ambar', 'naranja')
  }, null)

  const capaVolcan = sprite(ANCHO, ALTO, (p) => {
    for (let x = 0; x < ANCHO; x++) {
      const y = cresta(x, ANCHO, 176, [[2, 9, 1], [5, 5, 2], [11, 2, 0]])
      p.r(x, y, 1, ALTO - y, 'lila'); p.r(x, y, 1, 2, 'lavanda')
    }
    const cx = 150
    for (let y = 84; y < 215; y++) {
      const m = Math.round(14 + (y - 84) ** 1.22 * 0.31)
      const t = Math.round(2 * Math.sin(y * 0.7))
      p.r(cx - m, y, 2 * m, 1, 'rojo0')
      p.r(cx - m, y, Math.round(m * 0.55) + t, 1, 'rosa0')
      p.r(cx + Math.round(m * 0.35) + t, y, m - Math.round(m * 0.35) - t, 1, 'noche2')
    }
    p.r(cx - 14, 82, 28, 3, 'naranja'); p.r(cx - 10, 81, 20, 2, 'amarillo')
    // ríos de lava
    const rio = (x, largo, w, s) => { for (let i = 0; i < largo; i++) {
      const q = Math.round(x + s * i + 3 * Math.sin(i * 0.13)); p.r(q, 84 + i, w + 2, 1, 'rojo2'); p.r(q + 1, 84 + i, w, 1, i % 9 < 5 ? 'amarillo' : 'ambar') } }
    rio(cx - 9, 82, 3, -0.22); rio(cx + 1, 118, 4, 0.05); rio(cx + 8, 52, 2, 0.34)
  }, null)

  const capaMedia = sprite(ANCHO, ALTO, (p) => {
    for (let x = 0; x < ANCHO; x++) {
      const y = cresta(x, ANCHO, 198, [[1, 5, 0], [3, 6, 1], [7, 3, 2]])
      p.r(x, y, 1, ALTO - y, 'rojo1'); p.r(x, y, 1, 2, 'rojo2'); p.r(x, y + 12, 1, ALTO, 'rojo0')
    }
  }, null)

  const capaCerca = sprite(ANCHO, ALTO, (p) => {
    for (let x = 0; x < ANCHO; x++) {
      const y = cresta(x, ANCHO, 216, [[2, 3, 0], [5, 2, 1]])
      p.r(x, y, 1, ALTO - y, 'cafe0')
    }
    const palmera = (x, h) => {
      for (let i = 0; i < h; i++) p.r(x + Math.round(3 * Math.sin(i / 14)), 218 - i, 3, 1, 'cafe0')
      const y = 218 - h, q = x + Math.round(3 * Math.sin(h / 14))
      ;[-1, 1].forEach((s) => { for (let i = 0; i < 15; i++) {
        p.r(q + 1 + s * i, y + Math.round(i * i * 0.05) - 2, 2, 3, 'cafe0'); p.r(q + 1 + s * i * 0.8, y - 4 + Math.round((i - 6) ** 2 * 0.08), 2, 2, 'cafe0') } })
    }
    palmera(36, 46); palmera(58, 32); palmera(262, 40); palmera(338, 52)
    // costillas de un fósil
    for (let i = 0; i < 5; i++) { p.r(186 + i * 7, 202 + Math.abs(i - 2), 2, 16, 'cafe1'); p.r(188 + i * 7, 201 + Math.abs(i - 2), 3, 2, 'cafe1') }
  }, null)

  const capaSuelo = sprite(ANCHO, 30, (p) => {
    p.r(0, 0, ANCHO, 30, 'cafe1'); p.r(0, 0, ANCHO, 2, 'ambar'); p.r(0, 2, ANCHO, 3, 'cafe2'); p.r(0, 19, ANCHO, 11, 'cafe0')
    const a = azar(21)
    for (let i = 0; i < 46; i++) p.r(a() * ANCHO, 7 + a() * 10, 2 + a() * 7, 1, i % 2 ? 'cafe2' : 'cafe0')
    for (let i = 0; i < 9; i++) { const x = 12 + i * 42 + a() * 14; p.o(Math.round(x), 11, 9, 5, 'cafe2'); p.r(x + 2, 11, 4, 1, 'arena') }
    for (let i = 0; i < 6; i++) { const x = 30 + i * 63; p.r(x, 23, 20, 2, 'rojo2'); p.r(x + 4, 23, 10, 1, 'amarillo') }
    for (let x = 0; x < ANCHO; x += 6) p.r(x + (x % 4), 5, 2, 1, 'cafe2')
  }, null)

  const repetir = (g, capa, x, y) => {
    const q = -(((Math.round(x) % ANCHO) + ANCHO) % ANCHO)
    g.drawImage(capa, q, y); g.drawImage(capa, q + ANCHO, y)
  }

  // Medidas de Carrera.js divididas por dos: mismas reglas y misma dificultad
  class EscenaDino {
    constructor(semilla = 3) { this.semilla = semilla; this.reiniciar() }
    reiniciar() {
      Object.assign(this, { t: 0, x: 0, v: 145, y: 0, vy: 0, puntos: 0, cactus: [], polvo: [], proximo: 1.6, fin: 0, azar: azar(this.semilla++ * 991) })
    }
    saltar() { if (!this.y && !this.fin) { this.vy = 430; this.levantar(5) } }
    levantar(n) { for (let i = 0; i < n; i++) this.polvo.push({ x: 40 + this.azar() * 14, y: SUELO - 2, vx: -30 - this.azar() * 50, vy: -14 - this.azar() * 24, t: 0.35 }) }
    avanzar(dt, solo) {
      this.t += dt
      this.polvo = this.polvo.filter((q) => ((q.x += q.vx * dt), (q.y += q.vy * dt), (q.t -= dt) > 0))
      if (this.fin) { this.fin += dt; this.vy -= 1200 * dt; this.y = Math.max(0, this.y + this.vy * dt); return }
      this.v = Math.min(310, this.v + 2.5 * dt); this.x += this.v * dt
      if (this.y || this.vy > 0) {
        this.vy -= 1200 * dt; this.y += this.vy * dt
        if (this.y <= 0) { this.y = this.vy = 0; this.levantar(7) }
      }
      if ((this.proximo -= dt) <= 0) {
        this.cactus.push({ x: ANCHO + 10, n: this.v > 175 && this.azar() < 0.35 ? 2 : 1, f: this.azar() < 0.5 ? 0 : 1 })
        this.proximo = 1.15 + this.azar() * 0.9
      }
      for (const c of this.cactus) {
        c.x -= this.v * dt
        const w = c.n * 23
        if (!c.ya && c.x + w < 30) { c.ya = 1; this.puntos += 10 }
        if (solo && c.x > 40 && c.x < 74 + this.v * 0.1) this.saltar()
        if (c.x + 4 < 68 && c.x + w - 4 > 38 && this.y < 24) { this.fin = 0.001; this.vy = 170; this.levantar(12) }
      }
      this.cactus = this.cactus.filter((c) => c.x > -60)
    }
    dibujar(g) {
      const p = pincel(g), s = this.fin && this.fin < 0.25 ? Math.round(Math.sin(this.fin * 90) * 3) : 0
      g.save(); g.translate(s, 0)
      g.drawImage(fondoCielo, 0, 0)
      const vx = this.x * 0.04
      repetir(g, capaVolcan, vx, 0)
      for (let i = 0; i < 6; i++) { // humo
        const f = (this.t * 0.16 + i / 6) % 1, x = (((150 - vx) % ANCHO) + ANCHO) % ANCHO
        p.c(x + 26 * f * f + Math.sin(i * 2) * 4, 78 - f * 52, 3 + Math.round(f * 8), f < 0.35 ? 'rojo1' : f < 0.7 ? 'rosa0' : 'noche3')
      }
      repetir(g, capaMedia, this.x * 0.16, 0)
      repetir(g, capaCerca, this.x * 0.42, 0)
      repetir(g, capaSuelo, this.x, SUELO)
      for (const c of this.cactus) for (let i = 0; i < c.n; i++) {
        p.r(c.x + i * 23 + 1, SUELO + 1, 21, 2, 'cafe0')
        g.drawImage(CACTUS[(c.f + i) % 2], Math.round(c.x) + i * 23 - 1, SUELO - 30)
      }
      p.r(34 + this.y / 12, SUELO + 1, Math.max(10, 32 - Math.round(this.y / 6)), 2, 'cafe0')
      const n = this.fin ? 3 : this.y ? 2 : Math.floor(this.t * 10) % 2
      g.drawImage(DINO[n], 27, Math.round(SUELO - 34 - this.y) + (n === 1 ? -1 : 0))
      for (const q of this.polvo) p.r(q.x, q.y, q.t > 0.18 ? 3 : 2, q.t > 0.18 ? 3 : 2, q.t > 0.18 ? 'arena' : 'cafe2')
      g.restore()
    }
  }

  // ---- Pantallas chicas de las máquinas: 64×46 ------------------------------
  const MW = 64, MH = 46
  const miniDino = [0, 1].map((n) => sprite(18, 16, (p) => {
    p.r(1, 6, 4, 2, 'verde2'); p.r(3, 7, 9, 5, 'verde2'); p.o(8, 1, 9, 6, 'verde2'); p.r(8, 4, 4, 6, 'verde2')
    p.r(9, 1, 6, 1, 'verde3'); p.r(10, 8, 2, 3, 'amarillo'); p.r(11, 3, 2, 2, 'blanco'); p.r(12, 3, 1, 2, 'noche0')
    p.r(n ? 5 : 4, 12, 2, 3 - n, 'verde2'); p.r(n ? 9 : 8, 12, 2, 2 + n, 'verde2'); p.r(5, 5, 2, 2, 'naranja')
  }))
  const miniOvni = sprite(18, 12, (p) => {
    p.o(5, 1, 8, 6, 'azul2', 2); p.r(7, 2, 2, 2, 'cian'); p.o(1, 6, 16, 4, 'gris2', 1); p.r(3, 8, 12, 2, 'gris1')
    ;[3, 8, 13].forEach((x) => p.r(x, 7, 2, 1, 'amarillo'))
  })
  const roca = sprite(13, 13, (p) => { p.o(1, 1, 11, 11, 'gris1', 3); p.o(2, 2, 7, 6, 'gris2', 2); p.r(7, 7, 2, 2, 'gris0'); p.r(4, 4, 2, 2, 'gris1') })
  const RUTA = (() => { const r = []; for (let x = 0; x < 6; x++) r.push([x, 1]); for (let y = 2; y < 5; y++) r.push([5, y]); for (let x = 4; x >= 0; x--) r.push([x, 4]); for (let y = 3; y > 1; y--) r.push([0, y]); return r })()

  const MINI = {
    'dino-rush'(p, g, t) {
      p.r(0, 0, MW, MH, 'rosa1'); p.r(0, 10, MW, 9, 'rojo2'); p.r(0, 19, MW, 9, 'naranja'); p.r(0, 28, MW, 10, 'ambar')
      p.c(50, 18, 6, 'amarillo')
      for (let y = 14; y < 38; y++) { const m = 4 + Math.round((y - 14) * 0.75); p.r(24 - m, y, 2 * m, 1, 'rojo0'); p.r(24 + (y % 5 > 2 ? 1 : 0), y, 2, 1, 'amarillo') }
      p.r(0, 38, MW, 8, 'cafe1'); p.r(0, 38, MW, 1, 'ambar')
      const k = (t * 34) % 78, x = 68 - k, s = x < 30 && x > -8 ? Math.sin(((30 - x) / 38) * Math.PI) * 15 : 0
      p.r(x, 29, 4, 10, 'verde1'); p.r(x - 3, 31, 2, 4, 'verde1'); p.r(x - 2, 34, 8, 2, 'verde1'); p.r(x + 5, 30, 2, 5, 'verde1'); p.r(x + 1, 29, 1, 9, 'verde2')
      g.drawImage(miniDino[Math.floor(t * 8) % 2], 6, Math.round(24 - s))
      for (let i = 0; i < 6; i++) p.r(((i * 13 - t * 34) % 78 + 78) % 78 - 6, 41 + (i % 2) * 2, 4, 1, 'cafe2')
    },
    'snake-eater'(p, g, t) {
      p.r(0, 0, MW, MH, 'verde0')
      for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) p.r(x * 8, y * 8 - 1, 8, 8, 'verde1')
      const n = Math.floor(t * 5), c = (i) => RUTA[((n - i) % RUTA.length + RUTA.length) % RUTA.length]
      const [ax, ay] = RUTA[(Math.floor((n + 1) / 8) * 8 + 7) % RUTA.length]
      p.o(ax * 8 + 9, ay * 8, 6, 6, 'rojo2'); p.r(ax * 8 + 10, ay * 8 + 1, 1, 2, 'rosa2'); p.r(ax * 8 + 12, ay * 8 - 2, 2, 2, 'verde3')
      for (let i = 5; i >= 0; i--) { const [x, y] = c(i); p.o(x * 8 + 8, y * 8 - 1, 8, 8, i % 2 ? 'azul1' : 'azul2'); p.r(x * 8 + 10, y * 8, 4, 1, 'cian') }
      const [hx, hy] = c(0); p.r(hx * 8 + 10, hy * 8 + 1, 2, 2, 'blanco'); p.r(hx * 8 + 13, hy * 8 + 1, 2, 2, 'blanco'); p.r(hx * 8 + 11, hy * 8 + 2, 1, 1, 'noche0'); p.r(hx * 8 + 14, hy * 8 + 2, 1, 1, 'noche0')
    },
    'ufo-evader'(p, g, t) {
      p.r(0, 0, MW, MH, 'noche0'); p.c(52, 40, 15, 'azul0'); p.c(55, 42, 12, 'azul1'); p.r(42, 37, 14, 1, 'azul2')
      for (let i = 0; i < 16; i++) p.r(((i * 23 - t * (6 + (i % 3) * 8)) % 66 + 66) % 66, (i * 17) % 45, 1, 1, i % 3 ? 'lila' : 'hueso')
      const y = 17 + Math.round(Math.sin(t * 1.7) * 10)
      if (Math.sin(t * 1.7 + 1.6) < 0) { p.r(13, y + 11, 6, 2, 'ambar'); p.r(14, y + 13, 4, 2, 'naranja') }
      g.drawImage(miniOvni, 7, y)
      ;[[0, 5], [40, 28]].forEach(([d, q]) => g.drawImage(roca, Math.round(66 - ((t * 26 + d) % 82)), q))
    },
    'simon-gesture'(p, g, t) {
      const n = Math.floor(t * 1.1) % 4, on = (t * 1.1) % 1 < 0.72
      ;[['rojo1', 'rojo2'], ['verde1', 'verde3'], ['azul1', 'azul2'], ['cafe2', 'amarillo']].forEach((c, i) =>
        p.r((i % 2) * 32, i > 1 ? 23 : 0, 32, 23, c[i === n && on ? 1 : 0]))
      p.r(31, 0, 2, MH, 'noche0'); p.r(0, 22, MW, 2, 'noche0'); p.c(32, 23, 19, 'noche0'); p.c(32, 23, 17, 'noche2')
      g.drawImage(GESTOS[on ? ['indice', 'palma', 'victoria', 'teQuiero'][n] : 'puno'], 16, 5)
    },
  }

  // ---- Máquina: 92×140, con la pantalla en (14, 28) ---------------------------
  const COLORES = {
    'dino-rush': ['naranja', 'rojo1', 'ambar', 'DINO RUSH'], 'snake-eater': ['verde2', 'verde0', 'verde3', 'SNAKE EATER'],
    'ufo-evader': ['azul1', 'azul0', 'cian', 'UFO EVADER'], 'simon-gesture': ['ambar', 'cafe1', 'amarillo', 'SIMON GESTURE'],
  }
  const maquinas = Object.fromEntries(Object.entries(COLORES).map(([slug, [c, osc, luz, nombre]]) => [slug, sprite(92, 140, (p) => {
    // costados y cuerpo
    p.o(3, 2, 86, 134, osc, 2); p.r(3, 80, 86, 56, osc); p.r(5, 4, 5, 130, c); p.r(82, 4, 5, 130, c); p.r(5, 4, 1, 130, luz)
    // marquesina iluminada
    p.r(10, 4, 72, 17, 'noche0'); p.r(11, 5, 70, 15, luz); p.r(11, 17, 70, 3, c); p.r(11, 5, 70, 1, 'blanco')
    letras(p, nombre, Math.round(46 - anchoLetras(nombre) / 2), 9, 'noche0')
    // marco de la pantalla
    p.r(10, 21, 72, 58, 'noche1'); p.r(12, 26, 68, 50, 'noche0'); p.r(10, 21, 72, 2, 'noche3')
    // tablero inclinado: una cámara y la palma, sin palanca
    p.r(4, 80, 84, 3, luz); p.r(2, 83, 88, 12, c); p.r(2, 95, 88, 4, osc)
    p.o(16, 85, 12, 8, 'noche0', 2); p.o(19, 86, 6, 6, 'azul1', 2); p.r(20, 87, 2, 2, 'cian'); p.r(31, 86, 2, 2, 'rojo2')
    p.o(41, 88, 10, 6, 'hueso'); [41, 44, 47, 50].forEach((x) => p.r(x, 84, 2, 5, 'hueso')); p.r(38, 88, 3, 3, 'hueso')
    ;['rojo2', 'amarillo', 'azul2'].forEach((q, i) => { p.o(60 + i * 8, 86, 6, 6, 'noche0'); p.o(60 + i * 8, 85, 6, 5, q); p.r(62 + i * 8, 86, 2, 1, 'blanco') })
    // puerta y base
    p.o(26, 104, 40, 26, 'noche0'); p.r(28, 106, 36, 22, 'noche1'); p.r(28, 106, 36, 1, 'noche3')
    ;[33, 49].forEach((x) => { p.r(x, 110, 10, 10, 'gris0'); p.r(x, 110, 10, 1, 'gris1'); p.r(x + 4, 112, 2, 6, 'rojo2') })
    p.r(33, 123, 26, 2, 'gris0')
    p.r(12, 102, 10, 30, c); p.r(70, 102, 10, 30, c); p.r(14, 104, 6, 26, osc); p.r(72, 104, 6, 26, osc)
    p.r(5, 134, 82, 4, 'noche0')
  })]))
  function dibujarMaquina(g, slug, t) {
    g.clearRect(0, 0, 92, 140); g.drawImage(maquinas[slug], 0, 0)
    g.save(); g.translate(14, 28); g.beginPath(); g.rect(0, 0, MW, MH); g.clip()
    MINI[slug](pincel(g), g, t); g.restore()
    const p = pincel(g); p.r(14, 28, MW, 1, 'noche1'); p.r(16, 30, 6, 1, 'hueso'); p.r(16, 30, 1, 4, 'hueso')
  }

  // ---- Sala -----------------------------------------------------------------
  const alfombra = sprite(64, 64, (p) => {
    p.r(0, 0, 64, 64, 'noche2')
    const z = (x, y, c) => { for (let i = 0; i < 4; i++) { p.r(x + i * 3, y + (i % 2) * 3, 3, 2, c); p.r(x + i * 3, y + 1, 1, 3, c) } }
    z(6, 8, 'rosa1'); z(40, 38, 'azul2'); z(34, 6, 'ambar')
    p.c(14, 38, 5, 'rosa0'); p.c(14, 38, 2, 'noche2'); p.o(48, 18, 7, 7, 'azul1'); p.o(28, 52, 6, 6, 'verde2')
    ;[[4, 24], [30, 28], [56, 4], [58, 54], [22, 18], [8, 58], [44, 56]].forEach(([x, y]) => { p.r(x, y, 3, 1, 'lavanda'); p.r(x + 1, y - 1, 1, 3, 'lavanda') })
  }, null)
  const muro = sprite(32, 32, (p) => {
    p.r(0, 0, 32, 32, 'noche1'); p.r(0, 15, 32, 1, 'noche0'); p.r(0, 31, 32, 1, 'noche0'); p.r(7, 0, 1, 15, 'noche0'); p.r(23, 16, 1, 15, 'noche0')
    p.r(8, 0, 30, 1, 'noche2'); p.r(0, 0, 7, 1, 'noche2'); p.r(0, 16, 23, 1, 'noche2'); p.r(24, 16, 8, 1, 'noche2')
  }, null)

  // Íconos de 12×12 para la interfaz
  const ICONOS = {
    sonido: sprite(12, 12, (p) => { p.r(1, 4, 3, 4, 'hueso'); p.r(4, 3, 1, 6, 'hueso'); p.r(5, 2, 1, 8, 'hueso'); p.r(7, 4, 1, 4, 'hueso'); p.r(9, 2, 1, 8, 'hueso') }, null),
    pausa: sprite(12, 12, (p) => { p.r(2, 2, 3, 8, 'hueso'); p.r(7, 2, 3, 8, 'hueso') }, null),
    salir: sprite(12, 12, (p) => { for (let i = 0; i < 8; i++) { p.r(2 + i, 2 + i, 2, 1, 'hueso'); p.r(9 - i, 2 + i, 2, 1, 'hueso') } }, null),
    teclado: sprite(12, 12, (p) => { p.o(0, 2, 12, 8, 'hueso'); for (let i = 0; i < 4; i++) { p.r(2 + i * 2, 4, 1, 1, 'noche0'); p.r(2 + i * 2, 6, 1, 1, 'noche0') } p.r(3, 8, 6, 1, 'noche0') }, null),
    voz: sprite(12, 12, (p) => { p.o(4, 0, 4, 7, 'hueso'); p.r(2, 5, 1, 2, 'hueso'); p.r(9, 5, 1, 2, 'hueso'); p.r(3, 7, 1, 1, 'hueso'); p.r(8, 7, 1, 1, 'hueso'); p.r(4, 8, 4, 1, 'hueso'); p.r(5, 9, 2, 2, 'hueso'); p.r(3, 11, 6, 1, 'hueso') }, null),
  }

  return { P, GESTOS, DINO, CACTUS, ICONOS, EscenaDino, dibujarMaquina, alfombra, muro, roca, miniOvni, ANCHO, ALTO }
})()
