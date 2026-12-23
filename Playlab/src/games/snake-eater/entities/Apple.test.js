import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Apple from './Apple'

describe('Apple', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('por defecto es normal y no vence', () => {
    const apple = new Apple(3, 4)
    vi.advanceTimersByTime(60 * 60 * 1000)

    expect(apple).toMatchObject({ x: 3, y: 4, type: 'normal', ttl: null })
    expect(apple.isExpired()).toBe(false)
  })

  it('guarda el tipo indicado', () => {
    expect(new Apple(0, 0, 'gold', 3000).type).toBe('gold')
  })

  it('vence solo después de cumplir su duración', () => {
    const apple = new Apple(0, 0, 'gold', 3000)
    expect(apple.isExpired()).toBe(false)

    vi.advanceTimersByTime(3000)
    expect(apple.isExpired()).toBe(false)

    vi.advanceTimersByTime(1)
    expect(apple.isExpired()).toBe(true)
  })
})
