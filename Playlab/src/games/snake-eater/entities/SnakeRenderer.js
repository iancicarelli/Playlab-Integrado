import { ARTE_SNAKE as ARTE } from '@/arte/snake'

/** Lado de la celda `a` que toca a la celda `b`. */
function lado(a, b) {
  if (b.x !== a.x) return b.x > a.x ? 'right' : 'left'
  return b.y > a.y ? 'down' : 'up'
}

/** Dibuja la serpiente con una imagen por segmento. */
export default class SnakeRenderer {
  /**
   * @param {import('@/juego/EscenaJuego').default} scene
   * @param {import('./Snake').default} snake
   * @param {number} cell - lado de la celda en el dibujo, en píxeles
   */
  constructor(scene, snake, cell) {
    this.scene = scene
    this.snake = snake
    this.cell = cell
    this.images = []
  }

  /**
   * @param {boolean} [golpeada]
   * @param {{ x: number, y: number }[]} [segments]
   */
  update(golpeada = false, segments = this.snake.segments) {
    while (this.images.length > segments.length) this.images.pop().destroy()
    segments.forEach((segmento, i) => {
      const textura = this.textura(segments, i, golpeada)
      this.images[i] ??= this.scene.add.image(0, 0, textura).setOrigin(0)
      this.images[i]
        .setTexture(textura)
        .setPosition(segmento.x * this.cell, segmento.y * this.cell)
        .setDepth(i === 0 ? 2 : 1) // al chocar consigo misma, la cabeza queda encima
    })
  }

  textura(segments, i, golpeada) {
    const { direction } = this.snake
    const [previo, actual, siguiente] = [segments[i - 1], segments[i], segments[i + 1]]
    if (!previo) {
      const clave = `cabeza-${direction}-${golpeada}`
      return this.scene.textura(clave, () => ARTE.cabeza(direction, golpeada))
    }
    const desde = lado(actual, previo)
    if (!siguiente) return this.scene.textura(`cola-${desde}`, () => ARTE.cola(desde))
    const hasta = lado(actual, siguiente)
    // La mancha acompaña a la celda: así no titila al avanzar
    const manchado = (actual.x + actual.y) % 2 === 0
    const clave = `cuerpo-${desde}-${hasta}-${manchado}`
    return this.scene.textura(clave, () => ARTE.cuerpo(desde, hasta, manchado))
  }
}
