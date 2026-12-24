import { ARTE_SNAKE as ARTE } from '@/arte/snake'
import EscenaJuego, { FINAL } from '@/juego/EscenaJuego'
import Particulas from '@/juego/Particulas'
import Apple from './entities/Apple'
import Snake from './entities/Snake'
import SnakeRenderer from './entities/SnakeRenderer'
import celdaLibre from './utils/celdaLibre'
import { GRID_COLS, GRID_ROWS, GRID_SIZE } from './utils/constants'

import asco from './assets/asco.mp3'
import comer from './assets/comer.mp3'
import dorada from './assets/dorada.mp3'
import golpe from './assets/golpe.mp3'

const DIRECCIONES = { arriba: 'up', abajo: 'down', izquierda: 'left', derecha: 'right' }
const PASO = 150 // ms entre avances
const CELDA = GRID_SIZE / 2 // el dibujo mide la mitad
const JUGO = {
  normal: ['rojo2', 'rojo1'],
  gold: ['amarillo', 'ambar'],
  rotten: ['rosa1', 'rosa0'],
}
const DURACION = { normal: null, gold: 3000, rotten: 5000 } // ms

export default class EscenaSnake extends EscenaJuego {
  preload() {
    this.cargarEfectos({
      comer: { url: comer, volumen: 0.5 },
      dorada: { url: dorada, volumen: 0.5 },
      asco: { url: asco, volumen: 0.5 },
      golpe: { url: golpe, volumen: 0.6 },
    })
  }

  create() {
    this.dibujo(0, 0, 'tablero', ARTE.tablero)
    this.desdeChoque = null // s

    this.tiempo = 0 // ms de juego: no avanza en la pausa
    this.ultimoPaso = 0
    this.snake = new Snake(5, 5)
    this.snakeRenderer = new SnakeRenderer(this, this.snake, CELDA)
    this.snakeRenderer.update()
    this.imagenManzana = this.dibujo(0, 0, 'manzana-normal', () => ARTE.manzana('normal'))
    this.jugo = new Particulas(this.pincel())
    this.ponerManzana('normal')
  }

  alActuar({ nombre, fase }) {
    if (fase === 'inicio' && DIRECCIONES[nombre]) this.snake.setDirection(DIRECCIONES[nombre])
  }

  update(_, delta) {
    this.jugo.avanzar(delta / 1000)
    if (this.desdeChoque !== null) {
      this.desdeChoque += delta / 1000
      this.sacudir(this.desdeChoque)
      if (this.desdeChoque > FINAL) this.terminar()
      return
    }

    this.tiempo += delta
    if (this.tiempo - this.ultimoPaso < PASO) return
    this.ultimoPaso = this.tiempo

    this.snake.step()
    this.snakeRenderer.update()
    this.revisarChoques()
  }

  revisarChoques() {
    const { x, y } = this.snake.headPosition()
    const fuera = x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS
    if (fuera || this.snake.checkSelfCollision()) {
      // Contra el borde, la cabeza quedaría fuera de la pantalla: se ve la posición anterior
      this.chocar('golpe', this.snake.segments.slice(fuera ? 1 : 0))
    } else if (x === this.apple.x && y === this.apple.y) {
      this.comer()
    } else if (this.apple.isExpired(this.tiempo)) {
      this.ponerManzana()
    }
  }

  chocar(efecto, segmentos) {
    this.sonar(efecto)
    this.snakeRenderer.update(true, segmentos)
    this.desdeChoque = 0
  }

  comer() {
    const [x, y] = [(this.apple.x + 0.5) * CELDA, (this.apple.y + 0.5) * CELDA]
    this.jugo.lanzar(8, {
      x: [x - 3, x + 3],
      y: [y - 3, y + 3],
      vx: [-60, 60],
      vy: [-60, 60],
      dura: 0.35,
      colores: JUGO[this.apple.type],
    })
    if (this.apple.type === 'rotten') {
      this.chocar('asco')
      return
    }

    if (this.apple.type === 'gold') {
      this.sonar('dorada')
      this.sumar(500)
    } else {
      this.sonar('comer')
      this.sumar(100)
      this.snake.grow(1)
    }
    this.ponerManzana()
  }

  ponerManzana(tipo = tipoAlAzar()) {
    const celda = celdaLibre(GRID_COLS, GRID_ROWS, this.snake.segments)
    if (!celda) {
      this.terminar() // la serpiente llenó el tablero
      return
    }
    this.apple = new Apple(celda.x, celda.y, tipo, this.tiempo, DURACION[tipo])
    this.imagenManzana
      .setTexture(this.textura(`manzana-${tipo}`, () => ARTE.manzana(tipo)))
      .setPosition(celda.x * CELDA, celda.y * CELDA)
  }
}

function tipoAlAzar() {
  const azar = Math.random()
  if (azar < 0.15) return 'gold'
  if (azar < 0.25) return 'rotten'
  return 'normal'
}
