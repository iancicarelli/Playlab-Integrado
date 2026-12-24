import { dibujo } from '@/arte/dibujos'
import { ARTE_SIMON as ARTE } from '@/arte/simon'
import { GESTOS } from '@/controles/gestos/gestos'
import EscenaJuego from '@/juego/EscenaJuego'
import { ANCHO } from './medidas'
import Memoria, { VIDAS } from './Memoria'

// Cada gesto enciende sus paneles y tiene su nota: ayudan a recordar la secuencia.
// Paneles: 0 rojo, 1 verde, 2 azul y 3 amarillo
const ASPECTO = {
  puno: { paneles: [0], nota: 262 },
  palma: { paneles: [2], nota: 294 },
  indice: { paneles: [3], nota: 330 },
  victoria: { paneles: [1], nota: 392 },
  'pulgar-arriba': { paneles: [0, 1], nota: 440 },
  'pulgar-abajo': { paneles: [2, 3], nota: 523 },
  'te-quiero': { paneles: [0, 1, 2, 3], nota: 587 },
}
const NOTA_ERROR = 130
const TITULOS = {
  mostrar: 'Memoriza',
  repetir: 'Tu turno',
  bien: '¡Muy bien!',
  mal: 'Inténtalo de nuevo',
  fin: 'Sin vidas',
}
const LUCES_DE_TIEMPO = 24
const MEDIO = ANCHO / 4 // centro del dibujo, que mide la mitad que las reglas

export default class EscenaSimon extends EscenaJuego {
  create() {
    this.memoria = new Memoria(Object.keys(ASPECTO), {
      alMostrar: (gesto) => this.tono(ASPECTO[gesto].nota, 420),
      alAcertar: (gesto) => {
        this.tono(ASPECTO[gesto].nota, 300)
        this.acertado = { gesto, hasta: this.tiempo + 450 }
      },
      alFallar: () => this.tono(NOTA_ERROR, 600),
      alCompletar: () => this.sumar(1),
    })
    this.tiempo = 0
    this.acertado = null // último acierto, visible un momento

    const { CENTRO, PANELES } = ARTE
    this.dibujo(0, 0, 'consola', ARTE.consola)
    this.paneles = PANELES.map(({ x, y }, i) => {
      this.textura(`panel-${i}-true`, () => ARTE.panel(i, true))
      return this.dibujo(x, y, `panel-${i}-false`, () => ARTE.panel(i, false))
    })
    this.textura('disco-true', () => ARTE.disco(true))
    const esquina = CENTRO.radio + 1
    this.disco = this.dibujo(CENTRO.x - esquina, CENTRO.y - esquina, 'disco-false', () =>
      ARTE.disco(false),
    )
    for (const gesto of Object.keys(ASPECTO)) {
      this.textura(`guante-${gesto}`, () => ARTE.guante(gesto))
    }
    this.guante = this.add.image(CENTRO.x - 32, CENTRO.y - 36, 'guante-palma').setOrigin(0)
    this.luces = this.pincel()

    this.textura('vida-false', () => dibujo('corazon-vacio'))
    this.vidas = Array.from({ length: VIDAS }, (_, i) =>
      this.dibujo(ANCHO / 2 - 50 + i * 14, 7, 'vida-true', () => dibujo('corazon')),
    )
    this.titulo = this.cartel(MEDIO, 0, 17, 'amarillo')
    this.ronda = this.cartel(6, 0, 17, 'hueso')
    this.pregunta = this.cartel(CENTRO.x, CENTRO.y - 38, 56, 'lavanda')
    this.nombre = this.cartel(MEDIO, 221, 17, 'hueso')
    this.dibujar()
  }

  alActuar({ nombre, fase, previa }) {
    if (fase === 'inicio') this.memoria.presionar(nombre, previa)
    else this.memoria.soltar(nombre)
  }

  update(_, delta) {
    this.tiempo += delta
    this.memoria.avanzar(delta)
    this.dibujar()
    if (this.memoria.fase === 'fin') this.terminar()
  }

  dibujar() {
    const { fase, visible, vidas, secuencia } = this.memoria
    this.escribir(this.titulo, TITULOS[fase])
    this.escribir(this.ronda, `Ronda ${secuencia.length}`, 0)
    this.vidas.forEach((vida, i) => vida.setTexture(`vida-${i < vidas}`))

    const reciente = this.acertado?.hasta > this.tiempo ? this.acertado.gesto : null
    const gesto = visible ?? (fase === 'mostrar' ? null : reciente)
    this.paneles.forEach((panel, i) => {
      panel.setTexture(`panel-${i}-${Boolean(gesto && ASPECTO[gesto].paneles.includes(i))}`)
    })
    this.disco.setTexture(`disco-${fase === 'mal' && !gesto}`)
    this.guante.setVisible(Boolean(gesto))
    if (gesto) this.guante.setTexture(`guante-${gesto}`)
    this.escribir(this.pregunta, !gesto && fase === 'repetir' ? '?' : '')
    this.escribir(this.nombre, gesto ? GESTOS[gesto].etiqueta : '')

    this.luces.limpiar()
    this.dibujarTiempo()
    this.dibujarSecuencia()
  }

  /** Anillo de luces que se apagan mientras corre el plazo. */
  dibujarTiempo() {
    const { fase, restante } = this.memoria
    const { x, y, radio } = ARTE.CENTRO
    const encendidas = fase === 'repetir' ? Math.ceil(restante * LUCES_DE_TIEMPO) : 0
    for (let i = 0; i < LUCES_DE_TIEMPO; i++) {
      const angulo = -Math.PI / 2 - ((i + 0.5) / LUCES_DE_TIEMPO) * Math.PI * 2
      const [lx, ly] = [x + Math.cos(angulo) * (radio - 10), y + Math.sin(angulo) * (radio - 10)]
      const color = i >= encendidas ? 'noche3' : restante > 0.3 ? 'amarillo' : 'rojo2'
      this.luces.c(lx, ly, 3, 'noche0')
      this.luces.c(lx, ly, 2, color)
    }
  }

  /** Una luz por gesto: cuántos hay y cuántos faltan, sin decir cuáles son. */
  dibujarSecuencia() {
    const { fase, secuencia, paso } = this.memoria
    const separacion = Math.min(13, 320 / secuencia.length)
    const lado = Math.max(2, Math.round(separacion * 0.5))
    secuencia.forEach((_, i) => {
      const hecho = fase === 'bien' || (fase === 'repetir' && i < paso)
      const x = MEDIO + (i - (secuencia.length - 1) / 2) * separacion - lado / 2
      this.luces.r(x, 246, lado, lado, hecho ? 'verde3' : 'lila')
    })
  }
}
