# CLAUDE.md — Playlab

Portal web con cuatro minijuegos que se controlan con teclado, voz o gestos de la mano. Nació como
trabajo universitario de cuatro personas, cada una con su juego; el objetivo actual es unificarlo y
dejarlo como **proyecto de portafolio**, siguiendo el modelo de Venator (se prueba sin fricción,
README para reclutadores, identidad visual propia).

- `Playlab/`: front en Vue 3 + Vite 7 + Tailwind 4 (JavaScript, sin TypeScript).
- `backend-playlab/`: API en Spring Boot 3.3, Java 17, MySQL 8.4 y JWT.
- `Documentation/`: diagramas C4/BPMN y PDF del curso (2025). Históricos: hablan de PostgreSQL y de
  módulos que no existen. Ante una diferencia, manda el código.
- `Capturas/`: imágenes del README.

## Comandos

```bash
# Front (Node ^20.19 o >=22.12)
cd Playlab
npm ci
npm run dev        # http://localhost:5173
npm run build
npm run lint       # ojo: aplica --fix y modifica archivos
npm run lint:check # solo revisa; es el que usa el CI
npm test           # Vitest; npm run test:watch para dejarlo corriendo
npm run format

# Backend: el .env es obligatorio también con Docker
cd backend-playlab
cp .env.example .env          # y poner JWT_PRIVATE_KEY (openssl rand -base64 32)
docker compose up --build     # API en :8080, MySQL en :3306
./mvnw spring-boot:run        # sin Docker; usa root sin clave en localhost:3306/db-playlab
```

El CI (`.github/workflows/ci.yml`) revisa, prueba y compila el front, y compila el backend. Solo hay
pruebas de los controles, el catálogo, la partida, el audio y la lógica de Snake; el backend no tiene. Usuario sembrado:
`tester` / `123`.

## Front: cómo está hecho hoy

Snake usa la pantalla común; los otros tres todavía resuelven por su cuenta motor, controles, HUD y fin
de partida:

| Juego | Código | Motor | Gestos | Voz |
|---|---|---|---|---|
| Dino Rush | `games/dino-rush/DinoGestureRush.vue` | p5 1.4.0 (CDN) | MediaPipe Hands | volumen del micrófono |
| UFO Evader | `games/ufo-evader/UfoEvader.vue` | p5 0.9.0 (CDN) | MediaPipe Hands | volumen del micrófono |
| Snake Eater | `games/snake-eater/` | Phaser 4 (npm) | `controles/gestos` | `controles/voz` (palabras) |
| Simon Gesture | `games/simon-gesture/Logic/` | p5 1.9.3 (CDN) | Teachable Machine (remoto) | no tiene |

- Simon se juega solo con manos. Su modelo actual clasifica la imagen completa, por eso se rehará con
  detección de manos (`docs/PLAN.md`, 4.3).
- `src/controles/` tiene el contrato común de entrada (`iniciar`, `alActuar`, `detener`; ver
  `Control.js`), teclado, táctil, gestos (`ControlGestos`), palabras (`ControlPalabras`) y volumen
  (`ControlVolumen`). Por ahora solo lo usa Snake.
- En los componentes se usan con `useControl()`, que apaga cámara y micrófono al salir. Un control
  nuevo con cámara o micrófono extiende `ControlConDispositivo` y registra en la sesión lo que abre.
- MediaPipe Tasks Vision corre en un worker (`trabajadorGestos.js`) que bloquea toda petición externa:
  la biblioteca envía métricas a Google y no tiene opción para evitarlo. No importarla fuera de ahí.
- `/controles` (solo con `npm run dev`) es un banco de pruebas de todos los controles.
- **Pantalla común** (`src/components/juego/` y `src/juego/`): elegir control, permiso, cuenta regresiva,
  pausa, resultado, HUD, mejor marca y envío del puntaje. Un juego solo aporta una escena que extiende
  `EscenaJuego` y una `definicion.js` (forma descrita en `PantallaJuego.vue`; ejemplo en
  `games/snake-eater/`). La escena recibe acciones y avisa con `sumar()` y `terminar()`: no conoce el
  control ni la interfaz.
- En las escenas, medir el tiempo con `delta` y no con `Date.now()`, para que la pausa lo detenga.
- La mejor marca se guarda en el navegador (`mejoresMarcas.js`), aparte del ranking.
- Las pantallas de bienvenida de Dino, UFO y Simon están en `src/views/<juego>/`. El control elegido viaja en la URL:
  `?control=` (`keyboard`, `voice` o `gesture`).
- `src/games/catalogo.js` es la única lista de juegos: de ahí salen la portada, el ranking, las rutas
  (`/juegos/:juego`, `/juegos/:juego/jugar` y las pantallas intermedias) y `GAME_IDS`. Sus ids deben
  coincidir con `backend-playlab/src/main/resources/data.sql`; una prueba lo revisa.
- La portada no debe descargar código de los juegos: importarlos solo con `() => import()`.
- `src/services/AudioStore.js` es el único manejo de música y efectos; recuerda volumen y silencio. La
  música de Simon la indica `meta.musica` de la ruta; la de los juegos migrados, su definición.
- `src/services/api.js` es el único cliente HTTP.
- `@/` apunta a `Playlab/src/`.

## Backend

Capas `controller → service → persistence`. `/auth/log-in`, `/auth/sign-up` y `/auth/validate-token`
son públicos; todo lo demás exige `Authorization: Bearer`. El token dura 30 minutos y no se renueva.
La lista de endpoints está en `backend-playlab/README.md`.

## Problemas conocidos (comprobados el 2026-12-23)

Quitar cada línea al corregirla.

- **Dino Rush no arranca** si es el primer juego que se abre: espera `p5.dom.min.js` 1.4.0, que da
  404 en cdnjs. Solo funciona si otro juego ya cargó p5, y entonces usa esa versión.
- **Cámara y micrófono quedan encendidos** al salir de Dino (gestos y voz) y de UFO (voz). En
  `onUnmounted` los refs del template ya son `null`: guardar el stream en una variable propia.
- `api.js` tiene fijo `http://localhost:8080`; no hay variable de entorno.
- Los puntajes no se guardan si no hay sesión, y el ranking responde 401 a visitantes (la interfaz lo
  muestra como "Sin puntajes aún").
- `username` no es único: registrar un nombre repetido funciona y deja a ambas cuentas sin acceso.
- Una clave incorrecta responde 500 en lugar de 401.
- El puntaje lo declara el cliente y se acepta cualquier valor.
- CORS acepta cualquier origen con credenciales (`SecurityConfig`).
- `ddl-auto=create-drop`: la base se borra en cada reinicio.

## Convenciones

- Textos de interfaz y documentación en **español**.
- Cámara y micrófono solo funcionan en `localhost` o con HTTPS.
- El repo es público: no versionar secretos ni datos personales, ni detalles de infraestructura.
- El trabajo sigue `docs/PLAN.md`: leerlo antes de cambios no triviales, avanzar una subfase a la vez
  y no dar por cerradas las decisiones marcadas como "Propuesta".
