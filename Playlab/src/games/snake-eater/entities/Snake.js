const OPPOSITES = { up: 'down', down: 'up', left: 'right', right: 'left' };
const MAX_QUEUED_TURNS = 2;

export default class Snake {
  constructor(x, y, gridSize = 1, maxLength = 5) {
    this.gridSize = gridSize;
    this.segments = [{ x, y }];
    this.direction = 'right';
    this.turns = []; // giros pendientes: se aplica uno por paso
    this.maxLength = maxLength;
    this.alive = true;
  }

  setDirection(dir) {
    if (this.turns.length >= MAX_QUEUED_TURNS) return;
    // Se compara con el último giro en cola, que es hacia donde irá al aplicar este
    const previous = this.turns.at(-1) ?? this.direction;
    if (dir === previous || OPPOSITES[dir] === previous) return;
    this.turns.push(dir);
  }

  step() {
    if (!this.alive) return;
    this.direction = this.turns.shift() ?? this.direction;

    const head = { ...this.segments[0] };
    if (this.direction === 'up') head.y -= 1;
    if (this.direction === 'down') head.y += 1;
    if (this.direction === 'left') head.x -= 1;
    if (this.direction === 'right') head.x += 1;

    this.segments.unshift(head);
    if (this.segments.length > this.maxLength) this.segments.pop();
  }

  grow(amount = 1) {
    this.maxLength += amount;
  }

  checkSelfCollision() {
    const [head, ...body] = this.segments;
    return body.some(seg => seg.x === head.x && seg.y === head.y);
  }

  headPosition() {
    return this.segments[0];
  }
}
