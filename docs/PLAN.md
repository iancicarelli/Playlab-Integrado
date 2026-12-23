# Plan de trabajo — Playlab

Creado el 2026-12-23. Meta: unificar los cuatro juegos sobre una base común, darles una identidad
propia y publicar **al final**, con backend incluido.

Forma de trabajo: una subfase a la vez, se revisa y recién entonces se pasa a la siguiente. Al
terminar, marcar con ✅ y la fecha, y quitar de `CLAUDE.md` los problemas que haya resuelto.

## Decisiones

| Tema | Decisión | Estado |
|---|---|---|
| Publicación | Al final, en VPS propia y con backend. La demo anterior se retiró a propósito | Cerrada |
| Cuentas | Registro e inicio de sesión reales, solo con usuario y contraseña. Sin modo ni usuario de prueba | Cerrada |
| Simon | Se rehace con detección de manos. Se abandona el modelo que clasifica imágenes | Cerrada |
| Backend | Se mantiene Spring Boot + MySQL, corregido y simplificado | Cerrada |
| Motor | Phaser 4 para los cuatro juegos | Cerrada |
| Reconocimiento | MediaPipe Tasks Vision, un solo módulo para todos | Cerrada |
| Jugar sin cuenta | Se puede; la cuenta sirve para guardar puntajes y aparecer en el ranking | Cerrada |
| Estilo visual | Arcade en pixel art, con un salto grande de calidad | Cerrada |
| Detalle del estilo | Lo descrito en «Dirección visual» | Propuesta |
| Simon por posturas de cuerpo | Eliminado; Simon es solo con manos | Cerrada |

**Comprobado el 2026-12-23 en una copia:** Snake compila, se juega y se reinicia en Phaser 4.3.0 sin
cambiar su código. MediaPipe Tasks Vision 1.5.0 carga y responde con los archivos servidos desde el
propio sitio. Falta probar con manos reales (2.2).

## Para la sesión que implementa

**Avance**: fases 1 (`6cc5dc3`, `db10c4e` y `ae67342`, cuyo mensaje dice «fase 1.5»), 2 (`54a90db` y
`0cb38fd`) y 3 (`4259eb6`) hechas. Fase 4 aprobada, sin commit. Fase 5 implementada, sin commit: falta
el visto bueno del dueño. Sigue la 6.1.

1. Leer `CLAUDE.md` y este plan. Una subfase por vez; mostrar el resultado y esperar el visto bueno.
2. Los commits los hace solo el dueño.
3. Antes de borrar un archivo «vacío», mirar su tamaño y no sus líneas: `src/assets/style.css` tiene
   una sola línea sin salto final y es la que carga Tailwind.

Notas tras la **1.2** (2026-12-23):
- `npm audit` quedó en 0 avisos (eran 20). No subir todavía a Vite 8, ESLint 10 ni vue-router 5: no
  hacen falta.
- Snake en Phaser 4.3 probado con teclado en navegador. Voz y gestos solo con entradas simuladas:
  falta probarlos con micrófono y manos reales.
- No instalar aún MediaPipe Tasks Vision (es de la 2.2) ni quitar `@mediapipe/hands`, p5 o
  TensorFlow (4.4): los juegos sin migrar todavía los usan.
- Dino Rush seguirá sin arrancar si se abre primero, hasta la 4.1. Es esperado.

Notas de la **1.3** (2026-12-23):
- Vitest se queda en la 4: la 5 no admite Node 20, que el proyecto soporta y usa su `Dockerfile`.
- Las pruebas van junto al código, como `Nombre.test.js`.
- npm 10.9.9 falla al agregar Vitest (`edgesOut`). Si vuelve a pasar al instalar algo, usar
  `npx npm@11 install`; `npm ci` funciona con ambas.

Notas de la **1.4** (2026-12-23):
- Las pantallas intermedias son subrutas del catálogo (`instrucciones`, `opciones`, `fin`). Se
  reemplazan en la fase 3.
- Las direcciones antiguas `/games/...` ya no existen: llevan a la portada.
- La portada bajó de 1.847 kB a 138 kB de JS y CSS (de 524 kB a 48 kB con gzip). Queda su imagen de
  fondo, de 830 kB (6.5).

Notas de la **2.1** (2026-12-23):
- Táctil: `accion` se avisa al levantar el dedo o tras 200 ms quieto, para no confundirla con el
  inicio de un deslizamiento, y termina si el dedo se desliza. UFO y Dino necesitarán respuesta
  inmediata: agregar una opción sin deslizamiento al migrarlos (4.1 y 4.2).
- El tablero de Snake se reduce para caber en el teléfono; antes se recortaba.

Notas de la **2.2 a 2.4** (2026-12-23):
- MediaPipe envía métricas de uso a Google y pide el consentimiento del usuario. Se bloquean en el
  worker de gestos, comprobado durante más de un minuto.
- Gestos probados con las fotos públicas de MediaPipe como cámara simulada: puño, palma, índice,
  victoria y pulgar arriba; con poca luz, mucha luz, de lejos y en espejo. Pulgar abajo y «te quiero»
  no se han probado.
- El modelo (8,4 MB) está en el repo, en `src/controles/gestos/`. El `.wasm` sale del paquete npm.
- La voz por palabras depende del navegador: no funciona en Firefox y Chrome la procesa en sus
  servidores. El volumen se analiza en el dispositivo; lo usarán Dino y UFO (4.1 y 4.2).
- Dino y UFO siguen dejando encendidos la cámara y el micrófono hasta su migración.

Notas de la **fase 3** (2026-12-23):
- Con gestos se empieza levantando la palma; con palabras, diciendo «jugar». Con volumen (Dino y UFO)
  solo hay botón, ENTER o toque: un ruido no debe reiniciar la partida.
- La mejor marca del HUD es la del navegador. Unirla con la cuenta es de la 5.6.
- Un puntaje de 0 no se envía al ranking.
- El aspecto es provisorio: se define en la 6.1.

Notas de la **fase 4** (2026-12-23):
- El arte es el anterior. Las reglas están separadas del dibujo, para cambiarlo en la 6.1 y 6.3 sin
  rehacer los juegos.
- UFO conserva su dificultad progresiva, con dos cambios: los asteroides ocupan todo el alto (antes
  quedaba una franja segura arriba) y en el máximo salen cada 1,4 s y no cada 1,17 s, porque a veces
  dos seguidos no dejaban paso. La nave flota hasta el primer impulso.
- Simon: 3 vidas, 8 s por gesto y 1 punto por ronda. No hay dos gestos iguales seguidos, para no
  obligar a bajar la mano.
- Dino y UFO todavía no tienen sonido (6.3). La música de Simon pesa 2,7 MB (6.5).
- Falta probar con manos, voz y un teléfono reales. Pulgar abajo y «te quiero», que usa Simon, siguen
  sin probarse con la cámara.

Notas de la **fase 5** (2026-12-23):
- Spring Boot pasó de 3.3 a 4.2, porque la 3 ya no recibe parches gratuitos.
- Se eliminó lo que el front no usaba: roles, permisos, catálogo de juegos por API, perfil de otros
  jugadores, `validate-token` y `logout`. Solo se guarda la mejor marca, no cada partida.
- Los límites por IP confían en `X-Forwarded-For` solo si la conexión viene de una red privada: el
  proxy de la 7.1 debe enviarlo, y el puerto de la API no debe quedar expuesto.
- Las contraseñas no se pueden recuperar, porque no se pide correo. El registro lo avisa.
- Las páginas de cuenta y perfil tienen un aspecto provisorio (6.2).

## Arquitectura objetivo

```
Vue: páginas, cuenta, ranking, HUD, pausa y resultado
 └─ PantallaJuego: elegir control → permiso y calibración → jugar → resultado
     ├─ Entrada: teclado/táctil · gestos (MediaPipe) · voz   → emite acciones
     └─ Juego (escena de Phaser): recibe acciones            → emite puntaje y fin
```

El juego no sabe si la acción vino de una tecla, una mano o la voz. Agregar un juego consiste en
escribir su escena y declarar sus acciones.

## Dirección visual

Arcade en pixel art. **Idea central: tu mano es el joystick.** Un guante pixelado es el logo, el
cursor y el indicador de cámara, y para empezar se levanta la palma en lugar de insertar una ficha.

**Reglas**
- Los juegos se dibujan a 320×180 y se amplían sin suavizado (×4 = 1280×720, ×6 = 1920×1080).
- Un solo tamaño de píxel por pantalla. Baldosas de 16×16; personajes de 16 o 32 px.
- Una paleta común de 32 colores. Cada juego usa un subconjunto con su color dominante.
- Animación por cuadros y movimientos en píxeles enteros. Sin degradados, desenfoque ni sombras suaves.
- Letra pixelada en títulos, puntajes y botones; letra normal y legible en formularios y textos largos.
  Candidatas para títulos: Press Start 2P, Silkscreen y Pixelify Sans (todas tienen tildes, ñ, ¿ y ¡).
  Servirlas desde el sitio.
- Efecto de pantalla de tubo leve y desactivable. Sin destellos fuertes; respetar movimiento reducido.

**Pantallas**
- Portada: sala con cuatro máquinas; cada una muestra su juego en movimiento.
- Partida: el juego dentro del marco de su máquina, HUD común arriba y la cámara como pantalla chica.
- Resultado y ranking: tabla de récords de arcade, con la marca propia destacada.

**Mundos**: Dino, desierto volcánico al atardecer · Snake, huerto de noche · UFO, espacio profundo ·
Simon, consola con botones de colores y guante gigante (reemplaza la pizarra).

**Material actual**
- Sirve: `Snake.png` (16×16) y `asteroid.png`. Las manzanas son pixel art, pero más finas que la
  serpiente: redibujarlas a 16×16.
- Rehacer: dino, cactus y ovni (son ilustración suave), todos los fondos y ambos «Game Over».
- Origen: varios fondos llevan una marca de generador de IA en la esquina. No reutilizarlos.
- Para lo nuevo: paquetes con licencia CC0 más retoque propio, anotando autor y licencia de cada uno.

---

## Fase 1 · Limpieza y base del proyecto

- **1.1 Limpieza.** ✅ 2026-12-23. Quitar archivos vacíos, imágenes sin uso y el modo posturas. `.gitignore` en la
  raíz. *Listo cuando*: compila y no quedan archivos sin referencias.
- **1.2 Dependencias.** ✅ 2026-12-23. `npm update` dentro de las versiones mayores actuales y Phaser 4. Detalle en
  «Para la sesión que implementa». *Listo cuando*: `npm audit` no tiene avisos altos ni críticos,
  compila y Snake se juega y se reinicia con teclado.
- **1.3 Calidad.** ✅ 2026-12-23. Lint sin errores, Vitest instalado y un flujo de GitHub Actions que revise,
  pruebe y compile el front y compile el backend (sus pruebas son de la 5.5). *Listo cuando*: el flujo pasa en verde.
- **1.4 Estructura y rutas.** ✅ 2026-12-23. Un catálogo único de juegos (id, nombre, controles, escena), una ruta
  `/juegos/:juego` y carga diferida. *Listo cuando*: la portada no descarga el código de los juegos.

## Fase 2 · Controles compartidos

- **2.1 Contrato de entrada.** ✅ 2026-12-23. Interfaz común (`iniciar`, `alActuar`, `detener`) y teclado + táctil.
  *Listo cuando*: Snake se juega con flechas y deslizando el dedo.
- **2.2 Gestos.** ✅ 2026-12-23. Módulo único de cámara con MediaPipe, archivos servidos desde el sitio y vista
  previa con la mano dibujada. Probar con manos reales, distinta luz y ambas manos.
  *Listo cuando*: reconoce de forma estable los gestos que usarán los juegos.
- **2.3 Voz.** ✅ 2026-12-23. Dos modos: palabra (Snake) y volumen (Dino, UFO), este último con calibración del
  ruido ambiente. *Listo cuando*: avisa con claridad si el navegador no reconoce palabras.
- **2.4 Permisos y apagado.** ✅ 2026-12-23. Mensajes claros si se niega el permiso, opción de seguir con teclado y
  apagado garantizado. *Listo cuando*: una prueba automática confirma que cámara y micrófono quedan
  apagados al salir.

## Fase 3 · Pantalla de juego común

- **3.1 Flujo.** ✅ 2026-12-23. `PantallaJuego` con selección de control, calibración, cuenta regresiva, pausa,
  resultado y reinicio.
- **3.2 HUD.** ✅ 2026-12-23. Puntaje, mejor marca, control activo, volumen y salir, iguales en todos los juegos.
- **3.3 Audio.** ✅ 2026-12-23. Un solo manejo de música y efectos, con silencio que se recuerda.
- **3.4 Snake como piloto.** ✅ 2026-12-23. Migrarlo entero a esta base y corregir que la manzana aparezca sobre la
  serpiente. *Listo cuando*: Snake usa solo piezas comunes. **Aquí se revisa la base antes de migrar
  el resto.**

## Fase 4 · Migración de los juegos

- **4.1 Dino Rush.** ✅ 2026-12-23. Escena en Phaser; velocidad y obstáculos que aumentan con el tiempo.
- **4.2 UFO Evader.** ✅ 2026-12-23. Escena en Phaser; conservar la dificultad progresiva actual.
- **4.3 Simon Gesture.** ✅ 2026-12-23. Rehacer desde cero como juego de memoria: muestra la secuencia, la oculta y
  el jugador la repite; crece un gesto por ronda. Partir con los que MediaPipe ya reconoce: puño,
  palma, índice arriba, pulgar arriba, pulgar abajo, victoria y "te quiero". Teclado como alternativa.
- **4.4 Retiro de lo antiguo.** ✅ 2026-12-23. Borrar p5, TensorFlow, Teachable Machine y `@mediapipe/hands`.

*Listo cuando*, para cada juego: funciona con todos sus controles, abierto directo por su URL, en
computador y teléfono.

## Fase 5 · Backend

- **5.1 Cuentas.** Usuario único, largo y caracteres permitidos, clave mínima, 401 ante clave
  incorrecta. Quitar el usuario `tester` y simplificar roles y permisos.
- **5.2 Persistencia.** Migraciones con Flyway en lugar de `create-drop`. *Listo cuando*: los datos
  sobreviven a un reinicio.
- **5.3 Puntajes y ranking.** Ranking público con la mejor marca de cada jugador, lista vacía en vez
  de 404 y tope de puntaje razonable por juego. (Un puntaje calculado en el navegador siempre se
  puede falsificar; el tope solo evita lo absurdo.)
- **5.4 Protección.** Límite de intentos por IP, CORS cerrado y tamaño máximo de solicitud.
- **5.5 Pruebas.** Registro, inicio de sesión, puntaje y ranking contra una base real.
- **5.6 Conexión con el front.** URL configurable, sesión vencida bien tratada, perfil con las marcas
  propias y puntaje que no se pierde si se inicia sesión después de jugar.

## Fase 6 · Diseño

- **6.1 Identidad.** Cerrar la «Dirección visual»: maqueta de portada y de un juego, paleta, logo y
  tokens. *Listo cuando*: el dueño aprueba la maqueta. **Va antes de la fase 4.**
- **6.2 Páginas.** Portada, registro, inicio de sesión, ranking y perfil.
- **6.3 Juegos.** Arte coherente entre los cuatro. Revisar el origen y la licencia de imágenes y
  música; reemplazar lo que no se pueda acreditar.
- **6.4 Móvil y accesibilidad.** 390 px, foco visible, contraste, lector de pantalla y movimiento
  reducido.
- **6.5 Rendimiento.** Imágenes en WebP y pantalla de carga para los gestos, que descargan unos
  22 MB sin comprimir la primera vez.

## Fase 7 · Publicación

- **7.1 Imágenes de producción.** Front y API bajo el mismo dominio, sin puertos expuestos, con
  límites de memoria y sin secretos en el repo.
- **7.2 Documentación.** README para reclutadores, instrucciones aparte, capturas nuevas y créditos a
  los cuatro autores originales. Retirar los PDF, que contienen correos personales.
- **7.3 Ensayo.** Levantar todo en local como en producción y recorrerlo completo.
- **7.4 Despliegue.** Publicar con HTTPS y comprobar cámara, micrófono, registro y ranking desde un
  computador y un teléfono.
- **7.5 Portafolio.** Actualizar enlace, descripción y etiquetas.

## Orden

1 → 2 → 3 → 6.1 → 4 → resto de la 6 → 7. La identidad (6.1) va antes de migrar, para no dibujar los
juegos dos veces. La 5 puede avanzar en paralelo, salvo 5.6, que necesita la 3.
