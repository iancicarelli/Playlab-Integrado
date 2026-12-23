<template>
  <!-- Tocar en cualquier parte equivale al botón principal -->
  <div class="fondo" @click="alTocar">
    <section class="ventana" role="dialog" aria-modal="true" :aria-label="titulo">
      <h2>{{ titulo }}</h2>
      <slot></slot>
      <button
        v-if="accion"
        ref="principal"
        type="button"
        class="principal"
        :disabled="!lista"
        @click="$emit('avanzar')"
      >
        {{ lista ? accion : 'Cargando…' }}
      </button>
      <p v-if="accion && lista && ayuda" class="ayuda">{{ ayuda }}</p>
      <nav>
        <router-link :to="{ name: slug }">Cambiar control</router-link>
        <router-link to="/">Salir</router-link>
      </nav>
    </section>
  </div>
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
const emit = defineEmits(['avanzar'])

const principal = ref(null)

function alTocar(evento) {
  if (props.accion && props.lista && !evento.target.closest('button, a')) emit('avanzar')
}

// Con el foco en el botón, ENTER y espacio funcionan sin código propio
async function enfocar() {
  await nextTick()
  principal.value?.focus({ preventScroll: true })
}
onMounted(enfocar)
watch(() => [props.titulo, props.lista, props.accion], enfocar)
</script>

<style scoped>
.fondo {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: grid;
  padding: 1rem;
  overflow-y: auto;
  background: rgb(0 0 0 / 0.6);
  touch-action: auto;
}

.ventana {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: min(100%, 28rem);
  margin: auto;
  padding: 1.5rem;
  border: 2px solid #84cc16;
  border-radius: 0.75rem;
  background: #11170d;
  text-align: center;
}

h2 {
  font-size: 1.75rem;
  font-weight: 800;
}

.principal {
  min-width: 12rem;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  background: #84cc16;
  color: #11170d;
  font-size: 1.125rem;
  font-weight: 700;
  cursor: pointer;
}

.principal:disabled {
  background: #6b7280;
  color: #fff;
  cursor: wait;
}

.ayuda {
  font-size: 0.875rem;
  color: #d1d5db;
}

nav {
  display: flex;
  gap: 1.5rem;
  text-decoration: underline;
}
</style>
