const entre = ([desde, hasta]) => desde + Math.random() * (hasta - desde)

/** Motas que salen, se achican y desaparecen: polvo, jugo, chispas. */
export default class Particulas {
  #motas = []
  #pincel

  /** @param {ReturnType<import('./EscenaJuego').default['pincel']>} pincel */
  constructor(pincel) {
    this.#pincel = pincel
  }

  /**
   * Los rangos son `[mínimo, máximo]`, en píxeles del dibujo y en píxeles por segundo.
   * @param {number} cantidad
   * @param {{ x: number[], y: number[], vx: number[], vy: number[], dura: number, colores: [string, string] }} forma
   *   `colores`: al salir y al final
   */
  lanzar(cantidad, { x, y, vx, vy, dura, colores }) {
    for (let i = 0; i < cantidad; i++) {
      this.#motas.push({
        x: entre(x),
        y: entre(y),
        vx: entre(vx),
        vy: entre(vy),
        queda: dura,
        mitad: dura / 2,
        colores,
      })
    }
  }

  /** @param {number} s - segundos transcurridos */
  avanzar(s) {
    this.#pincel.limpiar()
    this.#motas = this.#motas.filter((mota) => (mota.queda -= s) > 0)
    for (const mota of this.#motas) {
      mota.x += mota.vx * s
      mota.y += mota.vy * s
      const nueva = mota.queda > mota.mitad
      const lado = nueva ? 3 : 2
      this.#pincel.r(mota.x, mota.y, lado, lado, mota.colores[nueva ? 0 : 1])
    }
  }
}
