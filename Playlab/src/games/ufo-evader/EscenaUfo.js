import Phaser from 'phaser'
import EscenaJuego from '@/juego/EscenaJuego'
import Vuelo, { ALTO, ANCHO, OVNI } from './Vuelo'
import asteroideSprite from './assets/asteroide.png'
import ovniGolpeadoSprite from './assets/ovni-golpeado.png'
import ovniSprite from './assets/ovni.png'

const ESTRELLAS = 45

export default class EscenaUfo extends EscenaJuego {
  preload() {
    this.load.image('ovni', ovniSprite)
    this.load.image('ovni-golpeado', ovniGolpeadoSprite)
    this.load.image('asteroide', asteroideSprite)
  }

  create() {
    this.vuelo = new Vuelo()
    this.cameras.main.setBackgroundColor('#0a0c1c')
    // Las más rápidas parecen más cercanas
    this.estrellas = Array.from({ length: ESTRELLAS }, () => {
      const cerca = Math.random()
      const estrella = this.add.circle(
        Math.random() * ANCHO,
        Math.random() * ALTO,
        0.8 + cerca * 1.2,
        0xffffff,
        0.45 + cerca * 0.45,
      )
      return { estrella, velocidad: 20 + cerca * 70 }
    })
    this.textures.get('asteroide').setFilter(Phaser.Textures.FilterMode.NEAREST)
    this.asteroides = new Map() // asteroide -> imagen
    this.ovni = this.add.image(OVNI.x, this.vuelo.y, 'ovni').setDisplaySize(68, 52)
    this.aviso = this.texto(ANCHO / 2, ALTO - 90, 'Sube para despegar', 26).setOrigin(0.5)
  }

  alActuar({ nombre, fase }) {
    if (['accion', 'arriba'].includes(nombre)) this.vuelo.impulsar(fase === 'inicio')
  }

  update(_, delta) {
    const { puntos } = this.vuelo
    this.vuelo.avanzar(delta)
    this.aviso.visible = !this.vuelo.despego
    this.dibujar(delta / 1000)
    if (this.vuelo.puntos > puntos) this.sumar(this.vuelo.puntos - puntos)
    if (this.vuelo.chocado) {
      this.ovni.setTexture('ovni-golpeado')
      this.terminar()
    }
  }

  dibujar(s) {
    for (const { estrella, velocidad } of this.estrellas) {
      estrella.x -= velocidad * s
      if (estrella.x < 0) estrella.setPosition(ANCHO, Math.random() * ALTO)
    }

    this.ovni.y = this.vuelo.y
    this.ovni.angle = this.vuelo.impulsando ? -8 : 0

    for (const [asteroide, imagen] of this.asteroides) {
      if (this.vuelo.asteroides.includes(asteroide)) continue
      imagen.destroy()
      this.asteroides.delete(asteroide)
    }
    for (const asteroide of this.vuelo.asteroides) {
      if (!this.asteroides.has(asteroide)) {
        const lado = asteroide.radio * 2
        this.asteroides.set(
          asteroide,
          this.add.image(0, 0, 'asteroide').setDisplaySize(lado * 1.1, lado),
        )
      }
      const imagen = this.asteroides.get(asteroide)
      imagen.setPosition(asteroide.x, asteroide.y)
      imagen.rotation += asteroide.giro * s
    }
  }
}
