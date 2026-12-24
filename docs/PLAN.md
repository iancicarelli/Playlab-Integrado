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
| Detalle del estilo | Maqueta en `docs/maqueta/` y «Dirección visual» | Cerrada |
| Simon por posturas de cuerpo | Eliminado; Simon es solo con manos | Cerrada |

**Comprobado el 2026-12-23 en una copia:** Snake compila, se juega y se reinicia en Phaser 4.3.0 sin
cambiar su código. MediaPipe Tasks Vision 1.5.0 carga y responde con los archivos servidos desde el
propio sitio. Falta probar con manos reales (2.2).

## Para la sesión que implementa

**Avance**: fases 1 (`6cc5dc3`, `db10c4e` y `ae67342`, cuyo mensaje dice «fase 1.5»), 2 (`54a90db` y
`0cb38fd`), 3 (`4259eb6`), 4 y 5 (`e5ce67b`) hechas. 6 aprobada,
sin commit desde la 6.2. 7.1, 7.2 y 7.3 implementadas: falta el visto bueno del dueño. Sigue la 7.4.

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

Notas de la **6.2** (2026-12-23):
- El gabinete mide 768 px de pantalla y todo cabe en 1280×720. Si la ventana es más baja, el juego se
  reduce por una fracción: es preferible a recortarlo o a mostrarlo a ×1.
- La ventana de la partida va dentro de la pantalla de la máquina. En el teléfono, si es más alta que
  el juego, la pantalla crece y el tablero baja; así la cámara sigue a la vista.
- La fila propia de los récords sale de los 50 primeros que entrega la API. Más abajo, o sin cuenta,
  aparece sin puesto y con la marca de este navegador.

Notas de la **6.3** a la **6.5** (2026-12-23):
- Tras un choque pasan 0,6 s antes del resultado, para que se vea. Las reglas no cambiaron.
- Dino y UFO tienen efectos, pero no música: en modo voz, el micrófono la oiría.
- La música y los efectos se eligieron por categoría y duración, sin poder oírlos: falta que el dueño
  los escuche. Origen y licencia en `docs/CREDITOS.md`.
- Los tamaños de la descarga de gestos van escritos en `descarga.js`; una prueba avisa si cambian al
  actualizar MediaPipe.
- Peso sin comprimir, hasta estar jugando con teclado (antes → después): portada 956 → 179 kB, Dino
  1.823 → 1.827, Snake 4.514 → 2.478, UFO 1.769 → 1.830 y Simon 4.464 → 2.255. En los juegos, casi
  1.600 kB son Phaser. Los gestos suman unos 22 MB la primera vez.

Notas de la **7.1** a la **7.3** (2026-12-23):
- El ensayo se hizo con HTTPS y un proxy Caddy temporal delante, contra la API real. Encontró que la
  política de seguridad bloqueaba los efectos cortos, incrustados como `data:`; ahora son archivos.
- La demo anterior, en Render, respondía 404. El README no enlaza ninguna demo hasta la 7.4.
- Los PDF se retiraron, pero siguen en el historial de git, con los correos.
- Comprimida, la descarga de los gestos es de unos 10 MB.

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

Arcade en pixel art. **Idea central: tu mano es el joystick.** Un guante pixelado es el logo y el
indicador de cámara, y para empezar se levanta la palma en lugar de insertar una ficha.

**Referencia**: `docs/maqueta/index.html` (se abre directo en el navegador). `docs/maqueta/arte.js`
tiene la paleta, los guantes, las máquinas, los íconos y Dino Rush, dibujados por código. Es arte
propio, sin licencias de terceros: usarlo como base y dibujar lo que falta de la misma forma. La
maqueta manda en el aspecto; el código del front, en el comportamiento.

**Reglas**
- Los juegos se dibujan a **384×256**, la mitad exacta de sus 768×512 actuales. Las reglas, sus
  medidas y la dificultad no se tocan: la escena divide por dos y redondea al dibujar.
- En computador se amplía por números enteros (×2 = 768×512; ×3 si cabe). En teléfono ocupa el ancho.
  Siempre sin suavizado.
- Un solo tamaño de píxel por escena. Los elementos de la página usan ×3; el guante grande, ×6.
- Solo los 32 colores de `Arte.P`. Contorno `noche0` de 1 px en personajes y objetos; los fondos no
  llevan contorno. Luz desde arriba a la izquierda.
- Animación por cuadros y en píxeles enteros. Sin degradados, desenfoque ni esquinas redondeadas: el
  cielo cambia de color con franjas y trama.
- Letras: Pixelify Sans (títulos y botones), Press Start 2P (solo puntajes y récords) y Atkinson
  Hyperlegible (todo lo demás). Servirlas desde el sitio, en WOFF2 y con su licencia OFL.
- Sin emojis en la interfaz: guantes e íconos de `arte.js`.
- Sin destellos fuertes. Con movimiento reducido, las máquinas quedan quietas y no hay sacudida.

**Pantallas**
- Portada: muro y alfombra, guante que se abre y se cierra, y cuatro máquinas con su juego en
  movimiento. En el teléfono, las máquinas se deslizan de lado.
- Partida: letrero, HUD, juego y tablero dentro de la máquina, con el color del juego. El tablero
  muestra la cámara, el volumen o los botones, según el control.
- Teléfono: sin pedir que se gire. El tablero ocupa el espacio que queda bajo el juego.
- Resultado y ranking: tabla de récords, con la fila propia destacada.

| Juego | Mundo | Color | Qué dibujar |
|---|---|---|---|
| Dino Rush | desierto volcánico al atardecer, cuatro capas con distinta velocidad | naranja | hecho en la maqueta |
| Snake Eater | huerto de noche, casillas de 16×16 en damero suave | verde | serpiente con cabeza, cuerpo, curva y cola; tres manzanas que se distingan por forma y no solo por color |
| UFO Evader | espacio profundo, tres capas de estrellas y un planeta | azul | ovni con propulsor encendido y golpeado; dos asteroides |
| Simon Gesture | consola con cuatro paneles de color y el guante al centro | amarillo | guantes de la maqueta; luces de ronda, vidas y tiempo |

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

- **5.1 Cuentas.** ✅ 2026-12-23. Usuario único, largo y caracteres permitidos, clave mínima, 401 ante clave
  incorrecta. Quitar el usuario `tester` y simplificar roles y permisos.
- **5.2 Persistencia.** ✅ 2026-12-23. Migraciones con Flyway en lugar de `create-drop`. *Listo cuando*: los datos
  sobreviven a un reinicio.
- **5.3 Puntajes y ranking.** ✅ 2026-12-23. Ranking público con la mejor marca de cada jugador, lista vacía en vez
  de 404 y tope de puntaje razonable por juego. (Un puntaje calculado en el navegador siempre se
  puede falsificar; el tope solo evita lo absurdo.)
- **5.4 Protección.** ✅ 2026-12-23. Límite de intentos por IP, CORS cerrado y tamaño máximo de solicitud.
- **5.5 Pruebas.** ✅ 2026-12-23. Registro, inicio de sesión, puntaje y ranking contra una base real.
- **5.6 Conexión con el front.** ✅ 2026-12-23. URL configurable, sesión vencida bien tratada, perfil con las marcas
  propias y puntaje que no se pierde si se inicia sesión después de jugar.

## Fase 6 · Diseño

- **6.1 Identidad.** ✅ 2026-12-23. Maqueta de portada, partida, teléfono y piezas en `docs/maqueta/`. *Listo cuando*:
  el dueño la aprueba.
- **6.2 Páginas.** ✅ 2026-12-23. Pasar paleta, letras y botones a tokens de Tailwind. Repartir `arte.js` en módulos de
  `src/arte/`: la portada carga solo guante, máquinas e íconos, nunca el arte de un juego. Rehacer
  portada, elección de control, HUD, ventanas de la partida, ranking, cuenta y perfil. *Listo cuando*:
  no queda el estilo anterior, y la portada sigue sin descargar código de los juegos.
- **6.3 Juegos.** ✅ 2026-12-23. De a uno: Dino, Snake, UFO y Simon. Las texturas se crean desde los módulos de arte.
  Agregar polvo, sacudida corta al chocar y efectos de sonido en Dino y UFO. Reemplazar la música y los
  sonidos cuyo origen no se conozca por otros CC0, y anotar autor, enlace y licencia en
  `docs/CREDITOS.md`. *Listo cuando*: pasan las pruebas de reglas sin cambiarlas, y no queda ninguna
  imagen ni sonido sin origen conocido.
- **6.4 Móvil y accesibilidad.** ✅ 2026-12-23. 360 y 390 px, foco visible, contraste AA, lector de pantalla y
  movimiento reducido. *Listo cuando*: cada pantalla se recorre solo con teclado y ninguna se desborda.
- **6.5 Rendimiento.** ✅ 2026-12-23. Borrar las imágenes reemplazadas (`landing.png`, `vistas.jpg`), comprimir la
  música y mostrar el avance real de la descarga de gestos, unos 22 MB sin comprimir la primera vez.
  *Listo cuando*: se informa el peso de la portada y de cada juego, antes y después.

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

1 → 2 → 3 → 4 → 5 → 6 → 7. Dentro de la 6, en orden: 6.2 antes de los juegos, y Dino primero, porque su
arte ya está hecho.
