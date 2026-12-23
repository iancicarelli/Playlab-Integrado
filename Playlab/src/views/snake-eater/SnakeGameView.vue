<template>
    <div
        class="relative flex flex-col items-center justify-center min-h-screen w-full bg-cover bg-center bg-snake text-white text-center px-6">
        <div class="absolute inset-0 bg-black/50"></div>

        <!-- Botón menú -->
        <button @click="goBack"
            class="absolute top-6 left-6 bg-white text-green-700 font-semibold py-2 px-4 rounded-full shadow-md hover:scale-105 cursor-pointer transition">
            Menú
        </button>

        <template v-if="estado === 'listo'">
            <!-- Indicador de control por voz -->
            <div v-if="tipo === 'voice'" class="absolute top-6 right-6 flex flex-col items-center space-y-2 z-10">
                <div
                    class="w-14 h-14 rounded-full flex items-center justify-center shadow-lg bg-red-500 animate-pulse">
                    🎤
                </div>
                <p class="text-sm text-white font-semibold">
                    {{ ETIQUETAS[ultimaDireccion] ?? 'Esperando comando...' }}
                </p>
            </div>

            <!-- Vista de la cámara -->
            <VistaCamara v-if="tipo === 'gesture'" :control="control" :etiquetas="ETIQUETAS_GESTOS"
                class="absolute! top-6 right-6 z-20 w-40 border-2 border-lime-500 rounded-xl shadow-lg" />

            <SnakeGame class="border-4 border-lime-500" :control="control" />
        </template>

        <PanelControl v-else-if="estado !== 'detenido'" class="relative z-10" :estado="estado" :error="error"
            :tipo="tipo" @reintentar="reintentar" @teclado="jugarConTeclado" />
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PanelControl from '@/components/PanelControl.vue'
import VistaCamara from '@/components/VistaCamara.vue'
import { useControl } from '@/composables/useControl'
import crearControl from '@/games/snake-eater/crearControl'
import SnakeGame from '@/games/snake-eater/SnakeGame.vue'

const ETIQUETAS = {
    arriba: '⬆️ Arriba',
    abajo: '⬇️ Abajo',
    izquierda: '⬅️ Izquierda',
    derecha: '➡️ Derecha',
}
const ETIQUETAS_GESTOS = {
    palma: 'Arriba',
    puno: 'Abajo',
    victoria: 'Izquierda',
    indice: 'Derecha',
}

const route = useRoute()
const router = useRouter()
const { control, estado, error, usar, reintentar } = useControl()
const tipo = computed(() => route.query.control || 'keyboard')
const ultimaDireccion = ref(null)

watch(
    tipo,
    (nuevoTipo) => {
        ultimaDireccion.value = null
        usar(crearControl(nuevoTipo))
        control.value.alActuar(({ nombre, fase }) => {
            if (fase === 'inicio') ultimaDireccion.value = nombre
        })
    },
    { immediate: true },
)

// Cambia la dirección para que recargar la página conserve la elección
const jugarConTeclado = () => router.replace({ query: { control: 'keyboard' } })
const goBack = () => router.push({ name: 'snake-eater' })
</script>

<style scoped>
.bg-snake {
    background-image: url('@/assets/bg-snake-vistas.jpg');
    background-size: cover;
    background-position: center;
}
</style>
