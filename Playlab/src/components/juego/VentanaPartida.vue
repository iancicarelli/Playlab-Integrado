<template>
  <section class="ventana panel" role="dialog" :aria-label="titulo">
    <slot name="antes"></slot>
    <h2>{{ titulo }}</h2>
    <slot></slot>
    <button
      v-if="accion"
      ref="principal"
      type="button"
      class="boton"
      :disabled="!lista"
      @click="$emit('avanzar')"
    >
      {{ lista ? accion : 'Cargando…' }}
    </button>
    <p v-if="accion && lista && ayuda" class="ayuda">{{ ayuda }}</p>
    <nav>
      <router-link :to="{ name: slug }" class="enlace">Cambiar control</router-link>
      <router-link to="/" class="enlace">Salir</router-link>
    </nav>
  </section>
</template>

<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  slug: { type: String, required: true },
  titulo: { type: String, required: true },
  /** Texto del botón principal. Sin valor, no hay botón. */
  accion: { type: String, default: null },
  /** Si ya se puede usar el botón principal */
  lista: { type: Boolean, default: true },
  ayuda: { type: String, default: null },
})
defineEmits(['avanzar'])

const principal = ref(null)

// Con el foco en el botón, ENTER y espacio funcionan sin código propio
async function enfocar() {
  await nextTick()
  principal.value?.focus({ preventScroll: true })
}
onMounted(enfocar)
watch(() => [props.titulo, props.lista, props.accion], enfocar)
</script>

<style scoped>
.ventana {
  display: grid;
  justify-items: center;
  gap: 12px;
  width: min(430px, 100% - 20px);
  margin-block: 10px;
  padding: 18px 24px;
  text-align: center;
}

h2 {
  font-size: clamp(26px, 4vw, 36px);
}

.ayuda {
  font-size: 15px;
  color: var(--color-lavanda);
}

nav {
  display: flex;
  gap: 24px;
}

@media (max-width: 620px), (max-height: 500px) {
  .ventana {
    gap: 10px;
    padding: 14px 12px;
  }
}
</style>
