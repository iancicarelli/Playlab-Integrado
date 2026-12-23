import EscenaJuego from '@/juego/EscenaJuego'
import Carrera, { ALTO, ANCHO, DINO, SUELO } from './Carrera'
import cactusSprite from './assets/cactus.png'
import dinoSprite from './assets/dino.png'
import fondo from './assets/fondo.webp'

const PIEDRAS = 14

export default class EscenaDino extends EscenaJuego {
  preload() {
    this.load.image('fondo', fondo)
    this.load.image('dino', dinoSprite)
    this.load.image('cactus', cactusSprite)
  }

  create() {
    this.carrera = new Carrera()
    this.add.image(0, 0, 'fondo').setOrigin(0).setDisplaySize(ANCHO, ALTO)
    this.add.rectangle(0, SUELO, ANCHO, ALTO - SUELO, 0x3b1220, 0.75).setOrigin(0)
    this.add.rectangle(0, SUELO, ANCHO, 3, 0xffb46b).setOrigin(0)
    // El fondo está quieto: las piedras muestran la velocidad
    this.piedras = Array.from({ length: PIEDRAS }, (_, i) =>
      this.add.rectangle(
        (i * ANCHO) / PIEDRAS,
        SUELO + 14 + ((i * 17) % 38),
        6 + ((i * 5) % 12),
        3,
        0xffb46b,
        0.6,
      ),
    )
    // La imagen trae espacio vacío arriba y abajo: los pies quedan a 222 de sus 256 px
    this.dino = this.add.image(DINO.x + DINO.ancho / 2, SUELO, 'dino').setOrigin(0.5, 222 / 256)
    this.dino.setDisplaySize(DINO.ancho, DINO.ancho)
    this.cactus = new Map() // obstáculo -> imágenes
    this.dibujar()
  }

  alActuar({ nombre, fase, previa }) {
    if (fase === 'inicio' && !previa && ['accion', 'arriba'].includes(nombre)) this.carrera.saltar()
  }

  update(_, delta) {
    const { puntos } = this.carrera
    this.carrera.avanzar(delta)
    for (const piedra of this.piedras) {
      piedra.x -= (this.carrera.velocidad * delta) / 1000
      if (piedra.x < -20) piedra.x += ANCHO + 40
    }
    this.dibujar()
    if (this.carrera.puntos > puntos) this.sumar(this.carrera.puntos - puntos)
    if (this.carrera.chocado) this.terminar()
  }

  dibujar() {
    const { altura, enElAire, obstaculos, tiempo } = this.carrera
    this.dino.y = SUELO - altura
    this.dino.angle = enElAire ? -8 : Math.sin(tiempo * 18) * 3

    for (const [obstaculo, imagenes] of this.cactus) {
      if (obstaculos.includes(obstaculo)) continue
      imagenes.forEach((imagen) => imagen.destroy())
      this.cactus.delete(obstaculo)
    }
    for (const obstaculo of obstaculos) {
      const { x, ancho, alto, cantidad } = obstaculo
      if (!this.cactus.has(obstaculo)) {
        const crear = () =>
          this.add
            .image(0, SUELO + 2, 'cactus')
            .setOrigin(0, 1)
            .setDisplaySize(ancho / cantidad, alto)
        this.cactus.set(obstaculo, Array.from({ length: cantidad }, crear))
      }
      this.cactus.get(obstaculo).forEach((imagen, i) => (imagen.x = x + (i * ancho) / cantidad))
    }
  }
}
