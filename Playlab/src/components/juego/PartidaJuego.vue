<template>
  <div class="partida" :class="{ abierta: ventana }" @click="alTocar">
    <div class="gabinete">
      <h1 class="letrero">{{ nombre }}</h1>
      <HudJuego
        :puntaje="puntaje"
        :mejor="mejor"
        :pausable="etapa === 'cuenta' || etapa === 'jugando'"
        class="hud"
        @pausar="pausar"
      />

      <div class="tv">
        <div
          ref="contenedor"
          class="lienzo"
          role="img"
          :aria-label="`${nombre}: ${definicion.objetivo}`"
          :style="{ aspectRatio: `${definicion.ancho} / ${definicion.alto}` }"
        ></div>
        <p v-if="etapa === 'cuenta'" class="cuenta" role="status">{{ cuenta }}</p>

        <VentanaPartida
          v-if="ventana"
          v-bind="ventana"
          :slug="definicion.slug"
          :lista="cargado"
          class="capa"
          @avanzar="avanzar"
        >
          <template v-if="tipo === 'gesture' && etapa === 'preparar' && controlListo" #antes>
            <GuanteSaludo :escala="2" class="saludo" />
          </template>

          <p v-if="falloDeCarga" role="alert">
            No se pudo cargar el juego. Revisa tu conexión y recarga la página.
          </p>
          <PanelControl
            v-else-if="!controlListo && estado !== 'detenido'"
            :estado="estado"
            :error="error"
            :descarga="descarga"
            :tipo="tipo"
            @reintentar="reintentar"
            @teclado="jugarConTeclado"
          />
          <template v-else-if="etapa === 'resultado'">
            <p class="total" data-prueba="total">{{ marcador(puntaje) }}</p>
            <TablaRecords v-if="records.length" :filas="records" class="tabla" />
            <p v-else-if="!esRecord">Tu mejor marca: {{ mejor.toLocaleString('es') }}</p>
            <p v-if="guardado" class="guardado" role="status">
              {{ MENSAJES_GUARDADO[guardado] }}
              <router-link
                v-if="['sin-sesion', 'vencida'].includes(guardado)"
                :to="{ name: 'Login', query: { volver: `/juegos/${definicion.slug}` } }"
                class="enlace"
              >
                Iniciar sesión
              </router-link>
            </p>
          </template>
          <template v-else>
            <ul class="instrucciones" :class="{ doble: opciones.instrucciones.length > 3 }">
              <li v-for="{ dibujo, texto } in opciones.instrucciones" :key="texto">
                <span class="dibujo"
                  ><DibujoPixel :nombre="dibujo" :escala="escala(dibujo)"
                /></span>
                {{ texto }}
              </li>
            </ul>
            <p v-if="etapa === 'preparar' && opciones.nota" class="nota">{{ opciones.nota }}</p>
          </template>
        </VentanaPartida>
      </div>

      <TableroControl
        :control="control"
        :tipo="tipo"
        :opciones="opciones"
        :listo="controlListo"
        :ultima-orden="ultimaOrden"
        class="mandos"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import DibujoPixel from '@/components/arte/DibujoPixel.vue'
import GuanteSaludo from '@/components/arte/GuanteSaludo.vue'
import PanelControl from '@/components/PanelControl.vue'
import TablaRecords from '@/components/TablaRecords.vue'
import { useControl } from '@/composables/useControl'
import alLevantarPalma from '@/controles/gestos/alLevantarPalma'
import { GESTOS } from '@/controles/gestos/gestos'
import { JUEGOS } from '@/games/catalogo'
import { usePartida } from '@/juego/usePartida'
import { useAudioStore } from '@/services/AudioStore'
import { enviarPuntaje } from '@/services/cuenta'
import { cargarRecords, marcador } from '@/services/records'
import HudJuego from './HudJuego.vue'
import TableroControl from './TableroControl.vue'
import VentanaPartida from './VentanaPartida.vue'

const props = defineProps({
  definicion: { type: Object, required: true },
  tipo: { type: String, required: true },
})

const MENSAJES_GUARDADO = {
  guardando: 'Guardando tu puntaje…',
  listo: 'Puntaje guardado en los récords.',
  error: 'No se pudo guardar tu puntaje. Se enviará junto con el próximo.',
  rechazado: 'Este puntaje no es válido para los récords.',
  'sin-sesion': 'Entra con una cuenta y este puntaje quedará en los récords.',
  vencida: 'Tu sesión venció. Entra de nuevo y este puntaje quedará en los récords.',
}
// Evita que una tecla o un toque del final de la partida la repita sin querer
const ESPERA_RESULTADO = 500 // ms

const router = useRouter()
const { nombre } = JUEGOS.find(({ slug }) => slug === props.definicion.slug)
const { playMusic, pauseMusic } = useAudioStore()
const opciones = computed(() => props.definicion.controles[props.tipo])

// --- Juego ---
const contenedor = ref(null)
const cargado = ref(false)
const falloDeCarga = ref(false)
let juego = null
let desmontado = false

const { etapa, cuenta, puntaje, mejor, esRecord, comenzar, pausar, reanudar, puntuar, terminar } =
  usePartida(props.definicion.slug, {
    alReiniciar: () => {
      guardado.value = null
      records.value = []
      playMusic() // la música vuelve a empezar
      juego.reiniciar()
    },
    alJugar: () => {
      playMusic(props.definicion.musica?.url, props.definicion.musica?.volumen)
      juego.correr()
      // El gesto o la tecla puede venir de antes: su 'inicio' ya pasó
      control.value.enCurso.forEach((nombre) =>
        juego.actuar({ nombre, fase: 'inicio', previa: true }),
      )
    },
    alDetener: () => {
      control.value.enCurso.forEach((nombre) => juego.actuar({ nombre, fase: 'fin' }))
      juego.detener()
      pauseMusic()
    },
    alTerminar: guardarPuntaje,
  })

onMounted(async () => {
  try {
    const [{ default: montarJuego }, { default: Escena }] = await Promise.all([
      import('@/juego/montarJuego'),
      props.definicion.cargarEscena(),
      document.fonts.load("700 20px 'Pixelify Sans'"), // los juegos la usan en sus carteles
    ])
    if (desmontado) return
    juego = montarJuego(
      contenedor.value,
      { Escena, ancho: props.definicion.ancho, alto: props.definicion.alto },
      { alCargar: () => (cargado.value = true), alPuntuar: puntuar, alTerminar: terminar },
    )
  } catch (causa) {
    console.error('No se pudo cargar el juego:', causa)
    falloDeCarga.value = true
  }
})

onBeforeUnmount(() => {
  desmontado = true
  juego?.destruir()
  playMusic()
})

// --- Control ---
const { control, estado, error, descarga, usar, reintentar } = useControl()
const controlListo = computed(() => estado.value === 'listo')
const ultimaOrden = ref(null)
// Los guantes son más grandes que los íconos: así quedan parejos
const escala = (dibujo) => (dibujo in GESTOS ? 1 : 2)

watch(
  () => props.tipo,
  () => {
    ultimaOrden.value = null
    usar(opciones.value.crear())
    control.value.alActuar((accion) => {
      if (accion.nombre === 'empezar') {
        if (accion.fase === 'inicio') avanzar()
        return
      }
      if (accion.fase === 'inicio') ultimaOrden.value = accion.nombre
      if (etapa.value === 'jugando') juego.actuar(accion)
    })
  },
  { immediate: true },
)

// Si la cámara o el micrófono fallan a media partida, se conserva en pausa
watch(estado, (nuevo) => {
  if (nuevo !== 'listo') pausar()
})

// Cambia la dirección para que recargar la página conserve la elección
const jugarConTeclado = () => router.replace({ query: { control: 'keyboard' } })

// --- Empezar, continuar y repetir ---
let inicioDeEtapa = 0

function avanzar() {
  if (!controlListo.value || !cargado.value) return
  if (etapa.value === 'pausa') reanudar()
  else if (etapa.value === 'preparar' || performance.now() - inicioDeEtapa > ESPERA_RESULTADO) {
    comenzar()
  }
}

const TITULOS = computed(() => ({
  preparar: [
    props.tipo === 'gesture' ? 'Levanta la palma para empezar' : 'Cómo se juega',
    'Empezar',
  ],
  pausa: ['Pausa', 'Continuar'],
  resultado: [esRecord.value ? '¡Nueva marca!' : 'Fin de la partida', 'Jugar otra vez'],
}))

const ventana = computed(() => {
  if (!TITULOS.value[etapa.value]) return null
  const [titulo, accion] = TITULOS.value[etapa.value]
  const puedeAvanzar = controlListo.value && !falloDeCarga.value
  const conPalma = props.tipo === 'gesture' && etapa.value !== 'preparar'
  const ayuda = conPalma ? 'También puedes levantar la palma' : opciones.value.ayuda
  return { titulo, accion: puedeAvanzar ? accion : null, ayuda }
})

// Con gestos, levantar la palma equivale al botón principal
watch(
  [etapa, control],
  (_, __, alLimpiar) => {
    inicioDeEtapa = performance.now()
    if (props.tipo === 'gesture' && ventana.value) {
      alLimpiar(alLevantarPalma(control.value, avanzar))
    }
  },
  { immediate: true },
)

// Con la ventana abierta, tocar en cualquier parte equivale al botón principal
function alTocar(evento) {
  if (ventana.value?.accion && !evento.target.closest('button, a, input')) avanzar()
}

function alPresionar(evento) {
  if (evento.repeat) return
  if (evento.code === 'Escape' || evento.code === 'KeyP') {
    if (etapa.value === 'pausa') avanzar()
    else pausar()
  } else if (evento.code === 'Enter' && !evento.target.closest?.('button, a')) {
    // El botón principal pierde el foco si se hace clic fuera de él
    if (ventana.value) avanzar()
  }
}
const alOcultar = () => document.hidden && pausar()

onMounted(() => {
  window.addEventListener('keydown', alPresionar)
  document.addEventListener('visibilitychange', alOcultar)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', alPresionar)
  document.removeEventListener('visibilitychange', alOcultar)
})

// --- Récords ---
const guardado = ref(null)
const records = ref([])

let envio = 0

async function guardarPuntaje(total) {
  const actual = ++envio
  // Si ya empezó otra partida, el resultado no corresponde
  const vigente = () => actual === envio && etapa.value === 'resultado'

  if (total > 0) {
    guardado.value = 'guardando'
    const resultado = await enviarPuntaje(props.definicion.slug, total)
    if (vigente()) guardado.value = resultado
  }
  // Sin conexión, el resultado se muestra sin la tabla
  const filas = await cargarRecords(props.definicion.slug, 3).catch(() => [])
  if (vigente()) records.value = filas
}
</script>

<style scoped>
/* Todo cabe en 1280×720 con el juego al doble de su tamaño (768×512) */
.partida {
  --tv: min(768px, 100vw - 54px, (100dvh - 208px) * 1.5);
  display: grid;
  height: 100dvh;
  overflow-y: auto;
  background: var(--ambiente);
  touch-action: none;
}

/* Con la ventana abierta la página se puede desplazar */
.abierta {
  touch-action: auto;
}

@media (min-width: 1206px) and (min-height: 976px) {
  .partida {
    --tv: 1152px;
  }
}

.gabinete {
  width: calc(var(--tv) + 54px);
  margin: auto;
  padding-inline: 21px;
  border: solid var(--color-noche0);
  border-width: 3px 3px 0;
  background: var(--cuerpo);
  box-shadow:
    inset 9px 0 var(--luz),
    inset -9px 0 var(--sombra);
}

.letrero {
  padding: 6px 12px 12px;
  border: solid var(--color-noche0);
  border-width: 0 3px;
  background: var(--letrero);
  box-shadow: inset 0 -6px var(--letrero-sombra);
  color: var(--color-noche0);
  font-size: 28px;
  line-height: 1;
  text-align: center;
}

/* El juego y la ventana comparten la celda: si la ventana es más alta, la pantalla crece */
.tv {
  display: grid;
  border: 3px solid var(--color-noche0);
  background: var(--color-noche0);
}

.tv > * {
  grid-area: 1 / 1;
}

.lienzo {
  align-self: start;
  overflow: hidden;
}

.cuenta {
  display: grid;
  place-items: center;
  color: var(--color-amarillo);
  font: 72px/1 var(--font-marcador);
  text-shadow: 6px 6px 0 var(--color-noche0);
}

.capa {
  place-self: center;
}

.mandos {
  min-height: 87px;
  padding-block: 6px;
}

.saludo {
  margin-bottom: -4px;
}

.instrucciones {
  display: grid;
  gap: 8px 18px;
  text-align: left;
}

.doble {
  grid-template-columns: repeat(2, auto);
}

.instrucciones li {
  display: flex;
  align-items: center;
  gap: 12px;
  line-height: 1.3;
}

.dibujo {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
}

.total {
  color: var(--color-amarillo);
  font: clamp(24px, 4vw, 36px) / 1 var(--font-marcador);
}

.tabla {
  --letra: 12px;
  --aire: 8px;
}

.guardado,
.nota {
  font-size: 15px;
}

.nota {
  color: var(--color-lavanda);
}

/* Teléfono: la máquina ocupa toda la pantalla y el tablero, lo que queda bajo el juego */
@media (max-width: 620px) {
  .partida {
    --tv: 100vw;
  }

  .gabinete {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    box-shadow: none;
  }

  .letrero {
    border: 0;
  }

  .tv {
    border-width: 3px 0;
  }

  .mandos {
    --camara: min(262px, max(120px, (100dvh - 500px) * 1.33));
    flex: 1 0 auto;
    flex-direction: column;
    padding: 18px 24px;
    background: var(--cuerpo);
    box-shadow:
      inset 0 6px var(--luz),
      inset 9px 0 var(--luz),
      inset -9px 0 var(--sombra);
    text-align: center;
  }

  .mandos :deep(.vista) {
    flex: none;
    flex-direction: column;
  }

  .mandos :deep(.textos) {
    flex: none;
    width: 100%;
  }

  .mandos :deep(figcaption) {
    text-align: left;
  }
}

/* Teléfono de lado: el tablero va junto al juego */
@media (orientation: landscape) and (max-height: 500px) {
  .partida {
    --tv: min((100dvh - 6px) * 1.5, 100vw - 240px);
  }

  .gabinete {
    display: grid;
    grid-template: 'tv letrero' auto 'tv hud' auto 'tv mandos' 1fr / var(--tv) minmax(0, 1fr);
    width: 100%;
    min-height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    box-shadow: none;
  }

  .tv {
    grid-area: tv;
    border-width: 3px 3px 3px 0;
  }

  .letrero {
    grid-area: letrero;
    border: 0;
    font-size: 22px;
  }

  .hud {
    grid-area: hud;
  }

  .mandos {
    grid-area: mandos;
    flex-direction: column;
    gap: 8px;
    padding: 10px;
    text-align: center;
  }

  .mandos :deep(.vista) {
    flex: none;
    flex-direction: column;
    gap: 8px;
  }

  .mandos :deep(.textos) {
    flex: none;
    width: 100%;
  }

  .mandos :deep(.botones-control button) {
    width: 60px;
    height: 58px;
  }
}
</style>
