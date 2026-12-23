<!-- Banco de pruebas de los controles. Solo existe con `npm run dev`, en /controles. -->
<template>
  <main class="mx-auto max-w-3xl space-y-4 p-6">
    <h1 class="text-2xl font-bold">Prueba de controles</h1>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="(opcion, clave) in OPCIONES"
        :key="clave"
        type="button"
        class="cursor-pointer rounded border px-3 py-1"
        :class="{ 'bg-black text-white': clave === tipo }"
        @click="elegir(clave)"
      >
        {{ opcion.nombre }}
      </button>
      <button type="button" class="cursor-pointer rounded border px-3 py-1" @click="apagar">
        Detener
      </button>
    </div>

    <p>
      Estado: <strong data-prueba="estado">{{ estado }}</strong>
      <span v-if="tipo === 'gestos' && estado === 'listo'">
        · {{ cuadros }} análisis/s · confianza {{ Math.round(confianza * 100) }} %</span
      >
    </p>

    <PanelControl
      v-if="!['listo', 'detenido'].includes(estado)"
      :estado="estado"
      :error="error"
      :tipo="tipo === 'gestos' ? 'gesture' : 'voice'"
      @reintentar="reintentar"
      @teclado="elegir('teclado')"
    />

    <VistaCamara v-if="tipo === 'gestos' && estado === 'listo'" :control="control" class="w-96" />

    <div v-if="medicion" class="relative h-6 bg-gray-200">
      <div
        class="h-full"
        :class="medicion.activo ? 'bg-green-600' : 'bg-gray-500'"
        :style="{ width: porcentaje(medicion.nivel) }"
      ></div>
      <div
        v-if="medicion.umbral !== null"
        class="absolute top-0 h-full w-1 bg-red-600"
        :style="{ left: porcentaje(medicion.umbral) }"
      ></div>
    </div>

    <ol class="font-mono text-sm" data-prueba="registro">
      <li v-for="(linea, i) in registro" :key="registro.length - i">{{ linea }}</li>
    </ol>
  </main>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import PanelControl from '@/components/PanelControl.vue'
import VistaCamara from '@/components/VistaCamara.vue'
import { useControl } from '@/composables/useControl'
import { crearTecladoYTactil } from '@/controles/ControlCombinado'
import ControlGestos from '@/controles/gestos/ControlGestos'
import { GESTOS } from '@/controles/gestos/gestos'
import ControlPalabras from '@/controles/voz/ControlPalabras'
import ControlVolumen from '@/controles/voz/ControlVolumen'

const OPCIONES = {
  teclado: { nombre: 'Teclado y táctil', crear: crearTecladoYTactil },
  gestos: {
    nombre: 'Gestos',
    // Cada gesto se informa con su propio nombre
    crear: () => new ControlGestos(Object.fromEntries(Object.keys(GESTOS).map((g) => [g, g]))),
  },
  palabras: { nombre: 'Voz: palabras', crear: () => new ControlPalabras() },
  volumen: { nombre: 'Voz: volumen', crear: () => new ControlVolumen() },
}

const { control, estado, error, usar, reintentar, detener } = useControl()
const tipo = ref(null)
const registro = ref([])
const medicion = ref(null)
const confianza = ref(0)
const cuadros = ref(0)
let contados = 0

function apagar() {
  detener()
  tipo.value = null
  medicion.value = null
}

function elegir(clave) {
  apagar()
  registro.value = []
  tipo.value = clave
  usar(OPCIONES[clave].crear())

  const inicio = performance.now()
  control.value.alActuar(({ nombre, fase }) => {
    const segundos = ((performance.now() - inicio) / 1000).toFixed(2)
    registro.value = [`${segundos} s  ${nombre} (${fase})`, ...registro.value].slice(0, 40)
  })
  control.value.alMedir?.((m) => (medicion.value = m))
  control.value.alDetectar?.((d) => {
    confianza.value = d.confianza
    contados++
  })
}

const porcentaje = (decibelios) => `${Math.max(0, Math.min(100, ((decibelios + 60) / 60) * 100))}%`

const reloj = setInterval(() => {
  cuadros.value = contados
  contados = 0
}, 1000)
onBeforeUnmount(() => clearInterval(reloj))
</script>
