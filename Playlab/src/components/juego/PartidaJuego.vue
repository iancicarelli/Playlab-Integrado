<template>
  <div class="partida" :class="{ 'con-botones': opciones.botones }">
    <HudJuego
      :puntaje="puntaje"
      :mejor="mejor"
      :tipo="tipo"
      :pausable="etapa === 'cuenta' || etapa === 'jugando'"
      class="ancho"
      @pausar="pausar"
    />

    <div class="tablero ancho" :style="{ aspectRatio: `${definicion.ancho} / ${definicion.alto}` }">
      <div ref="contenedor" class="lienzo"></div>
      <p v-if="etapa === 'cuenta'" class="cuenta" role="status">{{ cuenta }}</p>
    </div>

    <template v-if="controlListo && !ventana">
      <VistaCamara
        v-if="tipo === 'gesture'"
        :control="control"
        :etiquetas="opciones.etiquetas"
        class="indicador"
      />
      <MedidorVolumen v-else-if="control.alMedir" :control="control" class="indicador medidor" />
      <p v-else-if="tipo === 'voice'" class="indicador voz">
        🎤 {{ ultimaOrden ?? 'Te escucho…' }}
      </p>
      <BotonesControl v-if="opciones.botones" :control="control" :botones="opciones.botones" />
    </template>

    <VentanaPartida
      v-if="ventana"
      v-bind="ventana"
      :slug="definicion.slug"
      :lista="cargado"
      @avanzar="avanzar"
    >
      <p v-if="falloDeCarga" role="alert">
        No se pudo cargar el juego. Revisa tu conexión y recarga la página.
      </p>
      <PanelControl
        v-else-if="!controlListo && estado !== 'detenido'"
        :estado="estado"
        :error="error"
        :tipo="tipo"
        class="sin-marco"
        @reintentar="reintentar"
        @teclado="jugarConTeclado"
      />
      <template v-else>
        <div v-if="etapa === 'resultado'">
          <p v-if="esRecord" class="record">🏆 ¡Nueva mejor marca!</p>
          <p class="total" data-prueba="total">{{ puntaje.toLocaleString('es') }}</p>
          <p v-if="!esRecord">Tu mejor marca: {{ mejor.toLocaleString('es') }}</p>
          <p v-if="guardado" class="guardado" role="status">
            {{ MENSAJES_GUARDADO[guardado] }}
            <router-link
              v-if="['sin-sesion', 'vencida'].includes(guardado)"
              :to="{ name: 'Login', query: { volver: `/juegos/${definicion.slug}` } }"
            >
              Iniciar sesión
            </router-link>
          </p>
        </div>
        <ul v-else class="instrucciones">
          <li v-for="{ icono, texto } in opciones.instrucciones" :key="texto">
            <span aria-hidden="true">{{ icono }}</span> {{ texto }}
          </li>
        </ul>
        <VistaCamara
          v-if="tipo === 'gesture'"
          :control="control"
          :etiquetas="opciones.etiquetas"
          class="camara"
        />
        <MedidorVolumen v-if="control.alMedir" :control="control" class="medidor" />
        <p v-if="etapa === 'preparar' && opciones.nota" class="nota">{{ opciones.nota }}</p>
      </template>
    </VentanaPartida>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import MedidorVolumen from '@/components/MedidorVolumen.vue'
import PanelControl from '@/components/PanelControl.vue'
import VistaCamara from '@/components/VistaCamara.vue'
import { useControl } from '@/composables/useControl'
import alLevantarPalma from '@/controles/gestos/alLevantarPalma'
import { usePartida } from '@/juego/usePartida'
import { useAudioStore } from '@/services/AudioStore'
import { enviarPuntaje } from '@/services/cuenta'
import BotonesControl from './BotonesControl.vue'
import HudJuego from './HudJuego.vue'
import VentanaPartida from './VentanaPartida.vue'

const props = defineProps({
  definicion: { type: Object, required: true },
  tipo: { type: String, required: true },
})

const MENSAJES_GUARDADO = {
  guardando: 'Guardando tu puntaje…',
  listo: 'Puntaje guardado en el ranking.',
  error: 'No se pudo guardar tu puntaje. Se enviará junto con el próximo.',
  rechazado: 'Este puntaje no es válido para el ranking.',
  'sin-sesion': 'Entra con una cuenta y este puntaje quedará en el ranking.',
  vencida: 'Tu sesión venció. Entra de nuevo y este puntaje quedará en el ranking.',
}
// Evita que una tecla o un toque del final de la partida la repita sin querer
const ESPERA_RESULTADO = 500 // ms

const router = useRouter()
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
const { control, estado, error, usar, reintentar } = useControl()
const controlListo = computed(() => estado.value === 'listo')
const ultimaOrden = ref(null)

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

const TITULOS = {
  preparar: ['Cómo se juega', 'Empezar'],
  pausa: ['Pausa', 'Continuar'],
  resultado: ['Fin de la partida', 'Jugar otra vez'],
}

const ventana = computed(() => {
  if (!TITULOS[etapa.value]) return null
  const [titulo, accion] = TITULOS[etapa.value]
  const puedeAvanzar = controlListo.value && !falloDeCarga.value
  const ayuda = props.tipo === 'gesture' ? 'También puedes levantar la palma' : opciones.value.ayuda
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

// --- Ranking ---
const guardado = ref(null)

let envio = 0

async function guardarPuntaje(total) {
  if (total === 0) return
  const actual = ++envio
  guardado.value = 'guardando'
  const resultado = await enviarPuntaje(props.definicion.slug, total)
  // Si ya empezó otra partida, el aviso no corresponde
  if (actual === envio && etapa.value === 'resultado') guardado.value = resultado
}
</script>

<style scoped>
.partida {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  min-height: 100dvh;
  padding: 0.75rem;
  background: rgb(0 0 0 / 0.6);
}

/* El tablero nunca supera su tamaño original ni el alto de la pantalla */
.ancho {
  width: min(100%, 776px, calc((100dvh - var(--reserva, 6rem)) * 1.5));
}

/* Los botones van debajo del tablero y también deben caber */
.con-botones {
  --reserva: 11rem;
}

.partida .hud {
  width: min(100%, 776px);
}

.tablero {
  position: relative;
  border: 4px solid #84cc16;
  background: #111;
}

.lienzo {
  position: absolute;
  inset: 0;
}

.cuenta {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 6rem;
  font-weight: 800;
  text-shadow: 0 4px 0 #000;
}

.indicador {
  width: 10rem;
  border: 2px solid #84cc16;
  border-radius: 0.5rem;
}

.medidor {
  width: 10rem;
}

.voz {
  padding: 0.5rem;
  background: rgb(0 0 0 / 0.7);
  text-align: center;
  text-transform: capitalize;
}

/* Al lado del tablero si hay espacio; si no, debajo */
@media (min-width: 72rem), (orientation: landscape) and (max-height: 30rem) {
  .indicador {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
  }
}

section.sin-marco {
  padding: 0;
  background: none;
}

.camara {
  width: 12rem;
  border-radius: 0.5rem;
}

.instrucciones {
  display: grid;
  gap: 0.35rem;
  text-align: left;
}

.record {
  font-weight: 700;
  color: #facc15;
}

.total {
  font-size: 3rem;
  font-weight: 800;
  line-height: 1.2;
}

.guardado {
  margin-top: 0.5rem;
  font-size: 0.875rem;
}

.guardado a {
  text-decoration: underline;
}

.nota {
  font-size: 0.8rem;
  color: #d1d5db;
}
</style>
