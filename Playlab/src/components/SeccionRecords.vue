<template>
  <section id="records" class="records">
    <div>
      <h2>Récords de {{ juego.nombre }}</h2>
      <p class="mt-4">Tu fila siempre aparece destacada, aunque no estés entre los primeros.</p>
      <div class="juegos" role="group" aria-label="Juego">
        <button
          v-for="opcion in JUEGOS"
          :key="opcion.slug"
          type="button"
          class="boton dos"
          :aria-pressed="opcion === juego"
          @click="juego = opcion"
        >
          {{ opcion.nombre }}
        </button>
      </div>
      <router-link :to="{ name: juego.slug }" class="boton">Jugar {{ juego.nombre }}</router-link>
    </div>
    <TablaRecords v-if="filas?.length" :filas="filas" />
    <p v-else class="aviso" role="status">{{ aviso }}</p>
  </section>
</template>

<script setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { JUEGOS } from '@/games/catalogo'
import { cargarRecords } from '@/services/records'
import { sesion } from '@/services/sesion'
import TablaRecords from './TablaRecords.vue'

const juego = shallowRef(JUEGOS[0])
const filas = ref(null)
const fallo = ref(false)

const aviso = computed(() => {
  if (fallo.value) return 'No se pudieron cargar los récords. Inténtalo más tarde.'
  return filas.value ? 'Todavía no hay récords. ¡El primero puede ser tuyo!' : 'Cargando récords…'
})

// La fila propia cambia al entrar o salir de la cuenta
watch(
  [juego, sesion],
  async ([{ slug }], _, alLimpiar) => {
    let vigente = true
    alLimpiar(() => (vigente = false))
    filas.value = null
    fallo.value = false
    try {
      const nuevas = await cargarRecords(slug, 5)
      if (vigente) filas.value = nuevas
    } catch {
      if (vigente) fallo.value = true
    }
  },
  { immediate: true },
)
</script>

<style scoped>
.records {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: clamp(24px, 5vw, 72px);
  align-items: center;
  min-height: 390px;
}

h2 {
  font-size: clamp(30px, 4vw, 44px);
}

.juegos {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 22px 0;
}

.juegos .boton {
  padding-inline: 14px;
  font-size: 17px;
}

.aviso {
  color: var(--color-lavanda);
  text-align: center;
}

@media (max-width: 900px) {
  .records {
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
  }
}
</style>
