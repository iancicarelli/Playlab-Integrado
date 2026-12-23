/**
 * Catálogo único de juegos: la portada, el ranking y las rutas leen de aquí.
 *
 * - `id`: debe coincidir con los de V2__juegos.sql, en el backend.
 * - `controles`: valores que acepta `?control=`, en el orden en que se ofrecen.
 * - `pagina`: la pantalla común con la definición del juego. Según la ruta, muestra la elección de
 *   control o la partida. Se importa con `() => import()` para que cada juego se descargue solo al
 *   abrirlo.
 */
export const JUEGOS = [
  {
    id: 1,
    slug: 'dino-rush',
    nombre: 'Dino Rush',
    icono: '🦖',
    descripcion: 'Corre y salta con el dinosaurio',
    controles: ['keyboard', 'voice', 'gesture'],
    pagina: () => import('@/games/dino-rush/PaginaDino.vue'),
  },
  {
    id: 2,
    slug: 'snake-eater',
    nombre: 'Snake Eater',
    icono: '🐍',
    descripcion: 'Come y crece sin chocarte',
    controles: ['keyboard', 'voice', 'gesture'],
    pagina: () => import('@/games/snake-eater/PaginaSnake.vue'),
  },
  {
    id: 3,
    slug: 'simon-gesture',
    nombre: 'Simon Gesture',
    icono: '🎨',
    descripcion: 'Memoriza y repite la secuencia',
    controles: ['gesture', 'keyboard'],
    pagina: () => import('@/games/simon-gesture/PaginaSimon.vue'),
  },
  {
    id: 4,
    slug: 'ufo-evader',
    nombre: 'UFO Evader',
    icono: '🛸',
    descripcion: 'Esquiva los obstáculos espaciales',
    controles: ['keyboard', 'voice', 'gesture'],
    pagina: () => import('@/games/ufo-evader/PaginaUfo.vue'),
  },
]

/** Id numérico de cada juego por slug: `GAME_IDS['dino-rush']`. */
export const GAME_IDS = Object.fromEntries(JUEGOS.map(({ slug, id }) => [slug, id]))

/** Dos rutas por juego: `<slug>` para elegir el control y `<slug>-jugar` para la partida. */
export const RUTAS_JUEGOS = JUEGOS.flatMap(({ slug, pagina }) => [
  { path: `/juegos/${slug}`, name: slug, component: pagina },
  { path: `/juegos/${slug}/jugar`, name: `${slug}-jugar`, component: pagina },
])
