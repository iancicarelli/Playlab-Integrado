import { ARTE_DINO as ARTE } from '@/arte/dino'
import EscenaJuego, { FINAL } from '@/juego/EscenaJuego'
import Particulas from '@/juego/Particulas'
import Carrera, { ANCHO, DINO, SUELO } from './Carrera'
import golpe from './assets/golpe.mp3'
import punto from './assets/punto.mp3'
import salto from './assets/salto.mp3'

// Las reglas usan 768×512; el dibujo, la mitad
const PISO = SUELO / 2
const MEDIO = ANCHO / 2
const CRATER = 150

export default class EscenaDino extends EscenaJuego {
  preload() {
    this.cargarEfectos({
      salto: { url: salto, volumen: 0.35 },
      punto: { url: punto, volumen: 0.25 },
      golpe: { url: golpe, volumen: 0.6 },
    })
  }

  create() {
    this.carrera = new Carrera()
    this.recorrido = 0
    this.desdeChoque = null // s

    this.dibujo(0, 0, 'cielo', ARTE.cielo)
    this.volcan = this.capa(0, 'volcan', ARTE.volcan)
    this.humo = this.pincel()
    this.lomas = this.capa(0, 'lomas', ARTE.lomas)
    this.palmeras = this.capa(0, 'palmeras', ARTE.palmeras)
    this.suelo = this.capa(PISO, 'suelo', ARTE.suelo)
    this.sombras = this.pincel()
    this.cactus = new Map() // obstáculo -> imágenes
    for (let n = 0; n < 4; n++) this.textura(`dino-${n}`, () => ARTE.dino(n))
    this.dino = this.add
      .image(DINO.x / 2 - 3, 0, 'dino-0')
      .setOrigin(0)
      .setDepth(1)
    this.polvo = new Particulas(this.pincel())
    this.dibujar(0)
  }

  alActuar({ nombre, fase, previa }) {
    if (fase === 'inicio' && !previa && ['accion', 'arriba'].includes(nombre)) this.carrera.saltar()
  }

  update(_, delta) {
    const s = delta / 1000
    if (this.desdeChoque !== null) {
      this.desdeChoque += s
      this.sacudir(this.desdeChoque)
      this.dibujar(s)
      if (this.desdeChoque > FINAL) this.terminar()
      return
    }

    const { puntos, enElAire } = this.carrera
    this.carrera.avanzar(delta)
    this.recorrido += (this.carrera.velocidad / 2) * s
    if (this.carrera.enElAire && !enElAire) {
      this.sonar('salto')
      this.levantarPolvo(5)
    } else if (enElAire && !this.carrera.enElAire) this.levantarPolvo(7)

    if (this.carrera.puntos > puntos) {
      this.sonar('punto')
      this.sumar(this.carrera.puntos - puntos)
    }
    if (this.carrera.chocado) {
      this.desdeChoque = 0
      this.sonar('golpe')
      this.levantarPolvo(12)
    }
    this.dibujar(s)
  }

  levantarPolvo(cantidad) {
    const y = PISO - 2 - this.carrera.altura / 2
    this.polvo.lanzar(cantidad, {
      x: [40, 54],
      y: [y, y],
      vx: [-80, -30],
      vy: [-38, -14],
      dura: 0.35,
      colores: ['arena', 'cafe2'],
    })
  }

  dibujar(s) {
    this.volcan.tilePositionX = Math.round(this.recorrido * 0.04)
    this.lomas.tilePositionX = Math.round(this.recorrido * 0.16)
    this.palmeras.tilePositionX = Math.round(this.recorrido * 0.42)
    this.suelo.tilePositionX = Math.round(this.recorrido)
    this.dibujarHumo()
    this.sombras.limpiar()
    this.dibujarCactus()
    this.dibujarDino()
    this.polvo.avanzar(s)
  }

  dibujarHumo() {
    this.humo.limpiar()
    const x = (((CRATER - this.recorrido * 0.04) % MEDIO) + MEDIO) % MEDIO
    for (let i = 0; i < 6; i++) {
      const f = (this.carrera.tiempo * 0.16 + i / 6) % 1
      const color = f < 0.35 ? 'rojo1' : f < 0.7 ? 'rosa0' : 'noche3'
      const deriva = 26 * f * f + Math.sin(i * 2) * 4
      this.humo.c(x + deriva, 78 - f * 52, 3 + Math.round(f * 8), color)
    }
  }

  dibujarDino() {
    const { altura, enElAire, tiempo } = this.carrera
    const alto = altura / 2
    this.sombras.r(34 + alto / 12, PISO + 1, Math.max(10, 32 - Math.round(alto / 6)), 2, 'cafe0')
    const paso = Math.floor(tiempo * 10) % 2
    const cuadro = this.desdeChoque !== null ? 3 : enElAire ? 2 : paso
    this.dino.setTexture(`dino-${cuadro}`)
    this.dino.y = Math.round(PISO - 34 - alto) - (cuadro === 1 ? 1 : 0)
  }

  dibujarCactus() {
    const { obstaculos } = this.carrera
    for (const [obstaculo, imagenes] of this.cactus) {
      if (obstaculos.includes(obstaculo)) continue
      imagenes.forEach((imagen) => imagen.destroy())
      this.cactus.delete(obstaculo)
    }
    for (const obstaculo of obstaculos) {
      if (!this.cactus.has(obstaculo)) this.cactus.set(obstaculo, this.crearCactus(obstaculo))
      const { x, ancho, cantidad } = obstaculo
      this.cactus.get(obstaculo).forEach((imagen, i) => {
        imagen.x = Math.round(x / 2) + Math.round((i * ancho) / cantidad / 2) - 1
        this.sombras.r(imagen.x + 2, PISO + 1, imagen.width - 4, 2, 'cafe0')
      })
    }
  }

  crearCactus({ ancho, alto, cantidad }) {
    const w = Math.round(ancho / cantidad / 2)
    const h = Math.round(alto / 2)
    const primera = Math.round(Math.random())
    return Array.from({ length: cantidad }, (_, i) => {
      const variante = (primera + i) % 2
      const clave = `cactus-${w}-${h}-${variante}`
      return this.dibujo(0, PISO - h - 1, clave, () => ARTE.cactus(w, h, variante))
    })
  }
}
