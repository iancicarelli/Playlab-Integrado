import { describe, expect, it } from 'vitest'
import Snake from './Snake'

function avanzar(snake, pasos) {
  for (let i = 0; i < pasos; i++) snake.step()
}

describe('Snake', () => {
  it('parte con un segmento, viva y hacia la derecha', () => {
    const snake = new Snake(5, 5)

    expect(snake.segments).toEqual([{ x: 5, y: 5 }])
    expect(snake.direction).toBe('right')
    expect(snake.alive).toBe(true)
  })

  it.each([
    ['up', 'right', { x: 5, y: 4 }],
    ['down', 'right', { x: 5, y: 6 }],
    ['left', 'up', { x: 4, y: 5 }],
    ['right', 'up', { x: 6, y: 5 }],
  ])('avanza una celda hacia %s', (direccion, previa, esperado) => {
    const snake = new Snake(5, 5)
    snake.direction = previa
    snake.setDirection(direccion)
    snake.step()

    expect(snake.headPosition()).toEqual(esperado)
  })

  it.each([
    ['up', 'down'],
    ['down', 'up'],
    ['left', 'right'],
    ['right', 'left'],
  ])('si va hacia %s, ignora el giro hacia %s', (actual, opuesta) => {
    const snake = new Snake(5, 5)
    snake.direction = actual
    snake.setDirection(opuesta)
    snake.step()

    expect(snake.direction).toBe(actual)
  })

  it('no cambia de dirección hasta el siguiente paso', () => {
    const snake = new Snake(5, 5)
    snake.setDirection('up')
    expect(snake.direction).toBe('right')

    snake.step()
    expect(snake.direction).toBe('up')
  })

  it('no puede invertirse con dos giros rápidos en el mismo paso', () => {
    const snake = new Snake(5, 5)
    snake.setDirection('up')
    snake.setDirection('left') // opuesta a la dirección real, que aún es right
    snake.step()

    expect(snake.headPosition()).toEqual({ x: 5, y: 4 })
  })

  it('aplica dos giros rápidos en pasos seguidos', () => {
    const snake = new Snake(5, 5)
    snake.setDirection('up')
    snake.setDirection('left')
    avanzar(snake, 2)

    expect(snake.segments.slice(0, 2)).toEqual([
      { x: 4, y: 4 },
      { x: 5, y: 4 },
    ])
  })

  it('no guarda más de dos giros', () => {
    const snake = new Snake(5, 5)
    for (const direccion of ['up', 'left', 'down']) snake.setDirection(direccion)
    avanzar(snake, 4)

    expect(snake.direction).toBe('left')
  })

  it('no invierte tampoco respecto del giro en cola', () => {
    const snake = new Snake(5, 5)
    snake.setDirection('up')
    snake.setDirection('down')
    avanzar(snake, 2)

    expect(snake.direction).toBe('up')
  })

  it('repetir una dirección no ocupa lugar en la cola', () => {
    const snake = new Snake(5, 5)
    for (const direccion of ['right', 'up', 'up', 'left']) snake.setDirection(direccion)
    avanzar(snake, 2)

    expect(snake.direction).toBe('left')
  })

  it('se alarga hasta su largo máximo y luego suelta la cola', () => {
    const snake = new Snake(0, 0, 1, 3)
    avanzar(snake, 5)

    expect(snake.segments).toEqual([
      { x: 5, y: 0 },
      { x: 4, y: 0 },
      { x: 3, y: 0 },
    ])
  })

  it('al crecer conserva la cola en los pasos siguientes', () => {
    const snake = new Snake(0, 0, 1, 3)
    avanzar(snake, 5)
    snake.grow(2)
    expect(snake.segments).toHaveLength(3)

    avanzar(snake, 5)
    expect(snake.segments).toHaveLength(5)
  })

  it('no detecta choque al avanzar en línea recta', () => {
    const snake = new Snake(0, 0)
    avanzar(snake, 10)

    expect(snake.checkSelfCollision()).toBe(false)
  })

  it('detecta el choque consigo misma al cerrar un giro', () => {
    const snake = new Snake(0, 0, 1, 5)
    avanzar(snake, 5)
    for (const direccion of ['down', 'left', 'up']) {
      expect(snake.checkSelfCollision()).toBe(false)
      snake.setDirection(direccion)
      snake.step()
    }

    expect(snake.checkSelfCollision()).toBe(true)
  })

  it('no choca al entrar en la celda que la cola acaba de dejar', () => {
    const snake = new Snake(0, 0, 1, 4)
    avanzar(snake, 5)
    for (const direccion of ['down', 'left', 'up']) {
      snake.setDirection(direccion)
      snake.step()
    }

    expect(snake.checkSelfCollision()).toBe(false)
  })

  it('no se mueve si está muerta', () => {
    const snake = new Snake(5, 5)
    snake.alive = false
    snake.step()

    expect(snake.segments).toEqual([{ x: 5, y: 5 }])
  })
})
