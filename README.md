# Playlab

**Cuatro juegos de arcade que se controlan con la mano, con la voz o con el teclado.** Se abren en el
navegador y se juegan al instante, sin instalar nada ni crear una cuenta.

![Portada de Playlab: una sala con cuatro máquinas de arcade](Capturas/portada.png)

## Los juegos

| | |
| :---: | :---: |
| ![El dinosaurio salta un cactus frente a un volcán](Capturas/dino-rush.png) | ![La serpiente avanza hacia una manzana en un huerto de noche](Capturas/snake-eater.png) |
| **Dino Rush.** Abre la mano o haz un sonido para saltar los cactus. | **Snake Eater.** Gira con cuatro gestos o diciendo «arriba», «abajo», «izquierda» y «derecha». |
| ![Una nave esquiva asteroides cerca de un planeta](Capturas/ufo-evader.png) | ![Una consola de cuatro colores muestra el gesto que hay que recordar](Capturas/simon-gesture.png) |
| **UFO Evader.** Mantén la mano abierta o la voz para subir y esquivar asteroides. | **Simon Gesture.** Memoriza una secuencia de siete gestos y repítela frente a la cámara. |

### Cada quien juega como quiere

Antes de empezar se elige el control. Si la cámara o el micrófono fallan a media partida, el juego
queda en pausa y se puede seguir con el teclado.

![Pantalla para elegir entre teclado, voz y gestos](Capturas/controles.png)

### También en el teléfono

<p>
  <img src="Capturas/movil-portada.png" width="30%" alt="Portada en el teléfono" />
  <img src="Capturas/movil-dino-rush.png" width="30%" alt="Dino Rush en el teléfono, con el botón para saltar" />
  <img src="Capturas/movil-simon-gesture.png" width="30%" alt="Simon Gesture en el teléfono, con un botón por gesto" />
</p>

## Qué demuestra este proyecto

- **Visión por computador en el navegador.** Los gestos se reconocen en el propio dispositivo, en un
  hilo aparte para no frenar el juego. Las imágenes no se envían ni se guardan.
- **De cuatro proyectos sueltos a un producto.** Cada juego tenía su propia tecnología, pantallas y
  forma de leer la cámara. Hoy comparten motor, controles, pausa, sonido y récords.
- **Identidad propia.** Todo el arte es pixel art dibujado por código, con una paleta de 32 colores.
- **Accesibilidad.** Tres formas de jugar, navegación completa con teclado y respeto por la
  preferencia de movimiento reducido.
- **Cuentas y récords** con una API propia: contraseñas protegidas con bcrypt, límite de intentos y un puntaje que no se
  pierde si se crea la cuenta después de jugar.
- **Pruebas automáticas** de las reglas, los controles y la API. En Dino Rush y UFO Evader, un jugador
  automático comprueba que la dificultad siempre se pueda superar.

## Con qué está hecho

**Vue 3**, **Phaser 4** y **Tailwind CSS** en el sitio; **MediaPipe** para los gestos; **Spring Boot 4**
(Java 17) y **MySQL** en la API; **Docker** y **GitHub Actions** para publicarlo y probarlo.

```mermaid
flowchart LR
  subgraph Navegador
    C["Controles<br/>teclado · voz · gestos"] --> J["Juegos en Phaser"]
    J --> V["Sitio en Vue<br/>marcador, cuenta y récords"]
  end
  V -- "HTTPS" --> N["nginx"]
  N --> A["API<br/>Spring Boot"] --> D[("MySQL")]
```

## Probarlo en tu computador

Los pasos están en **[INSTRUCCIONES.md](INSTRUCCIONES.md)**.

## Créditos

Playlab nació en 2025 como trabajo universitario de **Armin Hucke**, **David Ibáñez**,
**Ian Cicarelli** e **Ignacio Uribe**, cada uno a cargo de un juego. Ian Cicarelli hizo después esta
versión unificada. La música, los efectos, las letras y sus licencias están en
[docs/CREDITOS.md](docs/CREDITOS.md).
