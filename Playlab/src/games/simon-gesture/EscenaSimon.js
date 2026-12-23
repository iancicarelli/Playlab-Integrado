import { GESTOS } from '@/controles/gestos/gestos'
import EscenaJuego from '@/juego/EscenaJuego'
import fondo from './assets/fondo.webp'
import { ALTO, ANCHO } from './medidas'
import Memoria, { VIDAS } from './Memoria'

// Cada gesto tiene su color y su nota: ayudan a recordar la secuencia
const ASPECTO = {
  puno: { color: 0xef4444, nota: 262 },
  palma: { color: 0x3b82f6, nota: 294 },
  indice: { color: 0xeab308, nota: 330 },
  victoria: { color: 0x22c55e, nota: 392 },
  'pulgar-arriba': { color: 0xa855f7, nota: 440 },
  'pulgar-abajo': { color: 0xf97316, nota: 523 },
  'te-quiero': { color: 0xec4899, nota: 587 },
}
const NOTA_ERROR = 130
const CENTRO = { x: ANCHO / 2, y: 235, radio: 105 }
const NEUTRO = 0x1f2937
const TITULOS = {
  mostrar: 'Memoriza',
  repetir: 'Tu turno',
  bien: '¡Muy bien!',
  mal: 'Inténtalo de nuevo',
  fin: 'Sin vidas',
}

export default class EscenaSimon extends EscenaJuego {
  preload() {
    this.load.image('fondo', fondo)
  }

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

    this.add.image(0, 0, 'fondo').setOrigin(0).setDisplaySize(ANCHO, ALTO)
    this.titulo = this.texto(ANCHO / 2, 70, '', 36).setOrigin(0.5)
    this.vidas = this.texto(ANCHO - 60, 60, '', 24).setOrigin(1, 0)
    this.ronda = this.texto(60, 60, '', 24)
    this.circulo = this.add.circle(CENTRO.x, CENTRO.y, CENTRO.radio, NEUTRO)
    this.plazo = this.add.graphics()
    this.icono = this.texto(CENTRO.x, CENTRO.y, '', 110).setOrigin(0.5).setPadding(12)
    this.nombre = this.texto(CENTRO.x, CENTRO.y + CENTRO.radio + 34, '', 26).setOrigin(0.5)
    this.puntos = this.add.graphics()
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
    const { fase, visible, vidas, secuencia, paso, restante } = this.memoria
    this.titulo.setText(TITULOS[fase])
    this.ronda.setText(`Ronda ${secuencia.length}`)
    this.vidas.setText('❤️'.repeat(vidas) + '🖤'.repeat(VIDAS - vidas))

    const reciente = this.acertado?.hasta > this.tiempo ? this.acertado.gesto : null
    const gesto = visible ?? (fase === 'mostrar' ? null : reciente)
    this.circulo.setFillStyle(gesto ? ASPECTO[gesto].color : fase === 'mal' ? 0x7f1d1d : NEUTRO)
    this.icono.setText(gesto ? GESTOS[gesto].icono : fase === 'repetir' ? '?' : '')
    this.nombre.setText(gesto ? GESTOS[gesto].etiqueta : '')

    this.plazo.clear()
    if (fase === 'repetir') {
      this.plazo.lineStyle(8, restante > 0.3 ? 0xffffff : 0xef4444)
      this.plazo.beginPath()
      this.plazo.arc(
        CENTRO.x,
        CENTRO.y,
        CENTRO.radio + 8,
        -Math.PI / 2,
        -Math.PI / 2 + restante * Math.PI * 2,
      )
      this.plazo.strokePath()
    }

    // Un punto por gesto: cuántos hay y cuántos faltan, sin decir cuáles son
    this.puntos.clear()
    const separacion = Math.min(26, 640 / secuencia.length)
    secuencia.forEach((_, i) => {
      const x = ANCHO / 2 + (i - (secuencia.length - 1) / 2) * separacion
      const hecho = fase === 'bien' || (fase === 'repetir' && i < paso)
      this.puntos.fillStyle(hecho ? 0x84cc16 : 0x9ca3af).fillCircle(x, 415, separacion * 0.3)
    })
  }
}
