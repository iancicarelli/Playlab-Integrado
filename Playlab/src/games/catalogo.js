/**
 * Catálogo único de juegos: la portada, el ranking y las rutas leen de aquí.
 *
 * - `id`: debe coincidir con backend-playlab/src/main/resources/data.sql.
 * - `controles`: valores que acepta `?control=`.
 * - `musica`: opcional; suena en todas las pantallas del juego. Los migrados la declaran en su
 *   definición y suena solo durante la partida.
 * - `entrada`: pantalla de /juegos/:juego.
 * - `subrutas`: pantallas de /juegos/:juego/<clave>. `jugar` es obligatoria.
 *
 * En los juegos migrados a la pantalla común, `entrada` y `jugar` son la misma página: muestra la
 * elección de control o la partida según la ruta.
 *
 * Los componentes se importan con `() => import()` para que cada juego se descargue solo al abrirlo.
 */
export const JUEGOS = [
  {
    id: 1,
    slug: 'dino-rush',
    nombre: 'Dino Rush',
    icono: '🦖',
    descripcion: 'Corre y salta con el dinosaurio',
    controles: ['keyboard', 'voice', 'gesture'],
    entrada: () => import('@/views/dino-rush/DinoWelcome.vue'),
    subrutas: {
      jugar: () => import('@/games/dino-rush/DinoGestureRush.vue'),
    },
  },
  {
    id: 2,
    slug: 'snake-eater',
    nombre: 'Snake Eater',
    icono: '🐍',
    descripcion: 'Come y crece sin chocarte',
    controles: ['keyboard', 'voice', 'gesture'],
    entrada: () => import('@/games/snake-eater/PaginaSnake.vue'),
    subrutas: {
      jugar: () => import('@/games/snake-eater/PaginaSnake.vue'),
    },
  },
  {
    id: 3,
    slug: 'simon-gesture',
    nombre: 'Simon Gesture',
    icono: '🎨',
    descripcion: 'Memoriza y repite la secuencia',
    controles: ['gesture'],
    musica: '/audio/simonMusic.mp3',
    entrada: () => import('@/views/simon-gesture/SimonMenuView.vue'),
    subrutas: {
      instrucciones: () => import('@/views/simon-gesture/SimonGestureInfoView.vue'),
      opciones: () => import('@/views/simon-gesture/SimonGestureOptionsViews.vue'),
      jugar: () => import('@/games/simon-gesture/SimonGestureGameView.vue'),
      fin: () => import('@/games/simon-gesture/SimonGameOverView.vue'),
    },
  },
  {
    id: 4,
    slug: 'ufo-evader',
    nombre: 'UFO Evader',
    icono: '🛸',
    descripcion: 'Esquiva los obstáculos espaciales',
    controles: ['keyboard', 'voice', 'gesture'],
    entrada: () => import('@/views/ufo-evader/UfoWelcome.vue'),
    subrutas: {
      jugar: () => import('@/games/ufo-evader/UfoEvader.vue'),
    },
  },
]

/** Id numérico de cada juego por slug: `GAME_IDS['dino-rush']`. */
export const GAME_IDS = Object.fromEntries(JUEGOS.map(({ slug, id }) => [slug, id]))

/**
 * Rutas de todos los juegos. La entrada se llama como el slug y las demás `<slug>-<subruta>`,
 * por ejemplo `snake-eater` y `snake-eater-jugar`.
 */
export const RUTAS_JUEGOS = JUEGOS.flatMap(({ slug, musica, entrada, subrutas }) => [
  { path: `/juegos/${slug}`, name: slug, component: entrada, meta: { musica } },
  ...Object.entries(subrutas).map(([subruta, component]) => ({
    path: `/juegos/${slug}/${subruta}`,
    name: `${slug}-${subruta}`,
    component,
    meta: { musica },
  })),
])
