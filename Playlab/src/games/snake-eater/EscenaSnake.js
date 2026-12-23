import EscenaJuego from '@/juego/EscenaJuego'
import Apple from './entities/Apple'
import Snake from './entities/Snake'
import SnakeRenderer from './entities/SnakeRenderer'
import celdaLibre from './utils/celdaLibre'
import { GAME_HEIGHT, GAME_WIDTH, GRID_COLS, GRID_ROWS, GRID_SIZE } from './utils/constants'

import appleNormalSprite from './assets/apples/apple_regular.png'
import appleGoldSprite from './assets/apples/apple_golden.png'
import appleRottenSprite from './assets/apples/apple_rotten.png'
import snakeSpriteSheet from './assets/snake/Snake.png'
import backgroundImage from './assets/background/background.jpg'
import eatSound from './assets/sounds/bite.wav'
import yuckSound from './assets/sounds/yuck.wav'
import punchesSound from './assets/sounds/punches.wav'

const DIRECCIONES = { arriba: 'up', abajo: 'down', izquierda: 'left', derecha: 'right' }
const PASO = 150 // ms entre avances
const DURACION = { normal: null, gold: 3000, rotten: 5000 } // ms

export default class EscenaSnake extends EscenaJuego {
  preload() {
    this.load.spritesheet('snake', snakeSpriteSheet, { frameWidth: 16, frameHeight: 16 })
    this.load.image('apple_normal', appleNormalSprite)
    this.load.image('apple_gold', appleGoldSprite)
    this.load.image('apple_rotten', appleRottenSprite)
    this.load.image('background', backgroundImage)
    this.cargarEfectos({
      comer: { url: eatSound, volumen: 0.5 },
      asco: { url: yuckSound },
      golpe: { url: punchesSound, volumen: 0.5 },
    })
  }

  create() {
    this.add.image(0, 0, 'background').setOrigin(0).setDisplaySize(GAME_WIDTH, GAME_HEIGHT)

    this.tiempo = 0 // ms de juego: no avanza en la pausa
    this.ultimoPaso = 0
    this.snake = new Snake(5, 5)
    this.snakeRenderer = new SnakeRenderer(this, this.snake, GRID_SIZE)
    this.snakeRenderer.update()
    this.appleSprite = this.add.image(0, 0, 'apple_normal')
    this.ponerManzana('normal')
  }

  alActuar({ nombre, fase }) {
    if (fase === 'inicio' && DIRECCIONES[nombre]) this.snake.setDirection(DIRECCIONES[nombre])
  }

  update(_, delta) {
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
      this.sonar('golpe')
      this.terminar()
    } else if (x === this.apple.x && y === this.apple.y) {
      this.comer()
    } else if (this.apple.isExpired(this.tiempo)) {
      this.ponerManzana()
    }
  }

  comer() {
    if (this.apple.type === 'rotten') {
      this.sonar('asco')
      this.terminar()
      return
    }

    this.sonar('comer')
    if (this.apple.type === 'gold') {
      this.sumar(500)
    } else {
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
    this.appleSprite
      .setTexture(`apple_${tipo}`)
      .setPosition((celda.x + 0.5) * GRID_SIZE, (celda.y + 0.5) * GRID_SIZE)
      .setDisplaySize(GRID_SIZE, GRID_SIZE)
  }
}

function tipoAlAzar() {
  const azar = Math.random()
  if (azar < 0.15) return 'gold'
  if (azar < 0.25) return 'rotten'
  return 'normal'
}
