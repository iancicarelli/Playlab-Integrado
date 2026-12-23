import { describe, expect, it } from 'vitest'
import Apple from './Apple'

describe('Apple', () => {
  it('por defecto es normal y no vence', () => {
    const apple = new Apple(3, 4)

    expect(apple).toMatchObject({ x: 3, y: 4, type: 'normal', ttl: null })
    expect(apple.isExpired(60 * 60 * 1000)).toBe(false)
  })

  it('guarda el tipo indicado', () => {
    expect(new Apple(0, 0, 'gold', 0, 3000).type).toBe('gold')
  })

  it('vence solo después de cumplir su duración', () => {
    const apple = new Apple(0, 0, 'gold', 5000, 3000)

    expect(apple.isExpired(5000)).toBe(false)
    expect(apple.isExpired(8000)).toBe(false)
    expect(apple.isExpired(8001)).toBe(true)
  })
})
