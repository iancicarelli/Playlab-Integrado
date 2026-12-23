export default class Apple {
  /**
   * @param {number} spawnAt - momento de la partida en que aparece, en ms
   * @param {number|null} ttl - cuánto dura, en ms; `null` si no vence
   */
  constructor(x, y, type = 'normal', spawnAt = 0, ttl = null) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.spawnAt = spawnAt;
    this.ttl = ttl;
  }

  /** `now` es el tiempo de juego, que se detiene en la pausa. */
  isExpired(now) {
    return this.ttl !== null && now - this.spawnAt > this.ttl;
  }
}
