# CLAUDE.md — Playlab

Portal web con cuatro minijuegos que se controlan con teclado, voz o gestos de la mano. Nació como
trabajo universitario de cuatro personas, cada una con su juego; el objetivo actual es unificarlo y
dejarlo como **proyecto de portafolio**, siguiendo el modelo de Venator (se prueba sin fricción,
README para reclutadores, identidad visual propia).

- `Playlab/`: front en Vue 3 + Vite 7 + Tailwind 4 (JavaScript, sin TypeScript).
- `backend-playlab/`: API en Spring Boot 4.2, Java 17, MySQL 8.4 y JWT.
- `deploy/`: producción con Docker, detrás de un proxy con HTTPS (`DESPLIEGUE.md`).
- `Documentation/`: diagramas C4/BPMN del curso (2025). Históricos: hablan de PostgreSQL y de
  módulos que no existen. Ante una diferencia, manda el código.
- `Capturas/`: imágenes del README, que es para reclutadores. Los pasos van en `INSTRUCCIONES.md`.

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
cp .env.example .env          # y poner JWT_PRIVATE_KEY (openssl rand -base64 32): sin ella no arranca
docker compose up --build     # API en :8080, MySQL en :3306
docker compose up -d db       # solo la base, para usar la API con el comando siguiente
./mvnw spring-boot:run
./mvnw test                   # necesita Docker: levanta su propio MySQL
```

Si el puerto 3306 está ocupado, cambiar `MYSQL_PORT` en `.env`. El CI (`.github/workflows/ci.yml`)
revisa, prueba y compila el front y el backend. No hay usuarios sembrados: se crean con el registro.

## Front: cómo está hecho hoy

Los cuatro juegos usan Phaser 4 y la pantalla común. Cada uno vive en `src/games/<juego>/`:

| Juego | Reglas | Gestos | Voz |
|---|---|---|---|
| Dino Rush | `Carrera.js` | palma: saltar | volumen |
| UFO Evader | `Vuelo.js` | palma: subir | volumen |
| Snake Eater | `EscenaSnake.js` y `entities/` | cuatro gestos, uno por dirección | palabras |
| Simon Gesture | `Memoria.js` | los siete que reconoce MediaPipe | no tiene |

- Las reglas van en una clase sin Phaser, con pruebas; la escena solo la hace avanzar y la dibuja. Así
  el arte cambia sin tocarlas. Dino y UFO tienen además un jugador automático en sus pruebas: si falla
  al cambiar velocidades o tamaños, el juego quedó demasiado difícil.
- Simon se juega con manos; el teclado y los botones en pantalla son la alternativa sin cámara.
- `src/controles/` tiene el contrato común de entrada (`iniciar`, `alActuar`, `detener`; ver
  `Control.js`), teclado, táctil, gestos (`ControlGestos`), palabras (`ControlPalabras`) y volumen
  (`ControlVolumen`). Los juegos de un botón usan `crearTecladoYToque()`: el toque actúa al instante.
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
- Las escenas dibujan a 384×256, la mitad de las medidas de las reglas, en píxeles enteros y sin
  suavizado. Las texturas salen de `src/arte/<juego>.js` con `textura()`, `dibujo()` y `capa()` de
  `EscenaJuego`; ahí están también los carteles, el pincel y la sacudida. El polvo y las chispas, en
  `juego/Particulas.js`. La portada no debe importar el arte de un juego.
- En las escenas, medir el tiempo con `delta` y no con `Date.now()`, para que la pausa lo detenga.
- La mejor marca se guarda en el navegador (`mejoresMarcas.js`), separada por cuenta; al entrar se
  completa con la del servidor.
- El control elegido viaja en la URL: `?control=` (`keyboard`, `voice` o `gesture`).
- `src/games/catalogo.js` es la única lista de juegos: de ahí salen la portada, el ranking, las rutas
  (`/juegos/:juego` y `/juegos/:juego/jugar`) y `GAME_IDS`. Sus ids deben
  coincidir con `V2__juegos.sql` del backend; una prueba lo revisa.
- `src/arte/` dibuja todo por código: `paleta.js` (32 colores, repetidos como tokens en
  `assets/style.css`; una prueba los compara), guantes, íconos, máquinas y sala. Los guantes e íconos se
  ponen con `<DibujoPixel nombre="…">`. Sin emojis, degradados ni esquinas redondeadas: las reglas están
  en «Dirección visual» de `docs/PLAN.md`, y la referencia, en `docs/maqueta/`.
- Los colores de la máquina de cada juego están en `PantallaJuego.vue`. `TableroControl.vue` muestra la
  cámara, el volumen o los botones bajo el juego.
- `src/services/records.js` arma la tabla de récords con la fila propia.
- La portada no debe descargar código de los juegos: importarlos solo con `() => import()`.
- `src/services/AudioStore.js` es el único manejo de música, efectos y notas; recuerda volumen y
  silencio. La música de cada juego la indica su definición.
- Todo sonido, letra o modelo de terceros se anota en `docs/CREDITOS.md` con origen y licencia.
- Cada ruta lleva `meta.titulo`: el router lo pone en la pestaña y pasa el foco al `h1`.
- `src/services/`: `api.js` es el único cliente HTTP, `sesion.js` guarda la sesión y `cuenta.js` reúne
  entrar, salir y enviar puntajes. Un puntaje que no se pudo enviar (sin cuenta, sesión vencida o sin
  conexión) queda en `puntajesPendientes.js` y sale al entrar o con el siguiente.
- La dirección de la API es `VITE_API_URL` (`Playlab/.env.example`); por defecto, `localhost:8080`.
- `@/` apunta a `Playlab/src/`.

## Backend

Capas `controller → service → persistence`; seguridad y límites en `config`. Endpoints y reglas, en
`backend-playlab/README.md`.

- Son públicos el registro, el inicio de sesión y el ranking; lo demás exige `Authorization: Bearer`. El
  token dura 7 días. No hay roles.
- Las tablas las crea Flyway (`src/main/resources/db/migration`). No editar una migración publicada:
  agregar otra. Hibernate solo valida.
- `score` guarda una fila por jugador y juego: su mejor marca. El tope por juego está en
  `game.max_score`; revisarlo si cambian los puntos de un juego.
- Las reglas de usuario y clave están repetidas en `AuthController.java` y en `cuenta.js`.
- El puntaje se calcula en el navegador y se puede falsificar: el tope solo evita lo absurdo.
- Los límites por IP (`RequestLimitsFilter`) viven en memoria: valen para una sola instancia.

## Producción

- `Playlab/nginx.conf` sirve el sitio, reenvía `/api` y `/auth`, y define la política de seguridad: solo
  permite recursos del propio sitio. Un recurso nuevo (`data:`, otro dominio, un worker) puede
  funcionar en desarrollo y quedar bloqueado ahí: probarlo con el ensayo de `INSTRUCCIONES.md`.
- `deploy/docker-compose.yml` no publica puertos ni usa `container_name`. El dominio, las subredes y
  las claves no van en este repo.

## Convenciones

- Textos de interfaz y documentación en **español**.
- Cámara y micrófono solo funcionan en `localhost` o con HTTPS.
- El repo es público: no versionar secretos ni datos personales, ni detalles de infraestructura.
- El trabajo sigue `docs/PLAN.md`: leerlo antes de cambios no triviales, avanzar una subfase a la vez
  y no dar por cerradas las decisiones marcadas como "Propuesta".
