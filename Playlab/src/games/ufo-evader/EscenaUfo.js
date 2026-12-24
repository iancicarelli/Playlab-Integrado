import { ARTE_UFO as ARTE } from '@/arte/ufo'
import EscenaJuego, { FINAL } from '@/juego/EscenaJuego'
import Particulas from '@/juego/Particulas'
import Vuelo, { ALTO, ANCHO, OVNI } from './Vuelo'
import choque from './assets/choque.mp3'
import impulso from './assets/impulso.mp3'
import punto from './assets/punto.mp3'

// Las reglas usan 768×512; el dibujo, la mitad
const NAVE_X = OVNI.x / 2
const VELOCIDAD_ESTRELLAS = [5, 14, 36] // px/s de cada capa
const PASO_DE_GIRO = (Math.PI * 2) / ARTE.CUADROS_DE_GIRO

export default class EscenaUfo extends EscenaJuego {
  preload() {
    this.cargarEfectos({
      impulso: { url: impulso, volumen: 0.12 },
      punto: { url: punto, volumen: 0.25 },
      choque: { url: choque, volumen: 0.5 },
    })
  }

  create() {
    this.vuelo = new Vuelo()
    this.tiempo = 0 // s
    this.desdeChoque = null // s

    this.dibujo(0, 0, 'espacio', ARTE.espacio)
    this.estrellas = VELOCIDAD_ESTRELLAS.map((_, i) =>
      this.capa(0, `estrellas-${i}`, () => ARTE.estrellas(i)),
    )
    this.asteroides = new Map() // asteroide -> { imagen, tipo, radio, angulo }
    for (let n = 0; n < 2; n++) this.textura(`llama-${n}`, () => ARTE.llama(n))
    for (let n = 0; n < 3; n++) this.textura(`ovni-${n}`, () => ARTE.ovni(n))
    this.llama = this.add
      .image(NAVE_X - 7, 0, 'llama-0')
      .setOrigin(0)
      .setDepth(1)
    this.ovni = this.add
      .image(NAVE_X - 19, 0, 'ovni-0')
      .setOrigin(0)
      .setDepth(1)
    this.chispas = new Particulas(this.pincel())
    this.aviso = this.cartel(ANCHO / 4, ALTO / 2 - 58, 20, 'amarillo')
    this.escribir(this.aviso, 'Sube para despegar')
    this.dibujar(0)
  }

  alActuar({ nombre, fase }) {
    if (!['accion', 'arriba'].includes(nombre) || this.desdeChoque !== null) return
    const activo = fase === 'inicio'
    if (activo && !this.vuelo.impulsando) this.sonar('impulso')
    this.vuelo.impulsar(activo)
  }

  update(_, delta) {
    const s = delta / 1000
    if (this.desdeChoque !== null) {
      this.desdeChoque += s
      this.sacudir(this.desdeChoque)
      this.chispas.avanzar(s)
      if (this.desdeChoque > FINAL) this.terminar()
      return
    }

    const { puntos } = this.vuelo
    this.vuelo.avanzar(delta)
    if (this.vuelo.despego) this.escribir(this.aviso, '')
    if (this.vuelo.puntos > puntos) {
      this.sonar('punto')
      this.sumar(this.vuelo.puntos - puntos)
    }
    if (this.vuelo.chocado) this.chocar()
    this.dibujar(s)
  }

  chocar() {
    this.desdeChoque = 0
    this.sonar('choque')
    const y = this.vuelo.y / 2
    this.chispas.lanzar(22, {
      x: [NAVE_X - 10, NAVE_X + 14],
      y: [y - 8, y + 8],
      vx: [-90, 90],
      vy: [-90, 90],
      dura: 0.55,
      colores: ['amarillo', 'naranja'],
    })
  }

  dibujar(s) {
    this.tiempo += s
    this.estrellas.forEach((capa, i) => {
      capa.tilePositionX = Math.round(this.tiempo * VELOCIDAD_ESTRELLAS[i])
    })
    this.dibujarNave()
    this.dibujarAsteroides(s)
    this.chispas.avanzar(s)
  }

  dibujarNave() {
    const y = Math.round(this.vuelo.y / 2) - 14
    const golpeada = this.desdeChoque !== null
    this.ovni.setTexture(`ovni-${golpeada ? 2 : Math.floor(this.tiempo * 4) % 2}`).y = y
    this.llama.setTexture(`llama-${Math.floor(this.tiempo * 14) % 2}`).y = y + 26
    this.llama.visible = this.vuelo.impulsando && !golpeada
  }

  dibujarAsteroides(s) {
    for (const [asteroide, { imagen }] of this.asteroides) {
      if (this.vuelo.asteroides.includes(asteroide)) continue
      imagen.destroy()
      this.asteroides.delete(asteroide)
    }
    for (const asteroide of this.vuelo.asteroides) {
      if (!this.asteroides.has(asteroide)) {
        this.asteroides.set(asteroide, {
          imagen: this.add.image(0, 0, 'ovni-0').setOrigin(0),
          tipo: Math.round(Math.random()),
          radio: Math.round(asteroide.radio / 2),
          angulo: 0,
        })
      }
      const roca = this.asteroides.get(asteroide)
      const { imagen, tipo, radio } = roca
      roca.angulo += asteroide.giro * s
      const vueltas = Math.floor(roca.angulo / PASO_DE_GIRO)
      const cuadro =
        ((vueltas % ARTE.CUADROS_DE_GIRO) + ARTE.CUADROS_DE_GIRO) % ARTE.CUADROS_DE_GIRO
      const clave = `roca-${radio}-${tipo}-${cuadro}`
      imagen
        .setTexture(this.textura(clave, () => ARTE.asteroide(radio, tipo, cuadro)))
        .setPosition(
          Math.round(asteroide.x / 2) - radio - 2,
          Math.round(asteroide.y / 2) - radio - 2,
        )
    }
  }
}
